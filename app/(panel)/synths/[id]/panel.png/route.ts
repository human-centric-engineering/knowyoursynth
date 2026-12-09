import { z } from 'zod';

import {
  panelPictureLimiter,
  panelPictureLimitKey,
} from '@/components/app/sharing/panel-picture-limit';
import {
  NOT_DRAWN_SECONDS,
  panelPicture,
  pictureKey,
  type PictureState,
} from '@/components/app/sharing/panel-picture';
import { getListedSynthDesign, getServedSound } from '@/lib/app/catalogue/read';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import { getCatalogueScope } from '@/lib/app/catalogue/scope';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { getClientIP } from '@/lib/security/ip';
import { createRateLimitResponse } from '@/lib/security/rate-limit';

/**
 * A synth's panel as a large picture (`panelPicture`), for the try-me home page's hero (`f-try-me` t-405): at its
 * Default patch, or with `?sound=<slug>` at one of its library sounds, as the synth page opens it.
 *
 * - **No sound:** any listed synth the registry has, live or Coming Soon, since try-me does not hide a synth's picture
 *   (as the thumbnail beside it). The same for everyone, so `public, no-cache`.
 * - **A sound:** only one the viewer is served (`getServedSound`, through their catalogue scope): a guest in try-me
 *   gets a live synth's ticked sounds and a 404 for any other. The answer depends on who asks, so `private, no-cache`.
 *
 * A page route beside the thumbnail, not under `/api/v1`, for the thumbnail's reasons: it is a picture of a page, and
 * a guest moving through a synth's patches asks for several in a row. Revalidated by its ETag, which is a hash of what
 * the picture is drawn from, so the answer is usually an empty 304.
 *
 * Capped per IP in the handler (`panelPictureLimiter`, t-417): the proxy's matcher skips `.png` paths, so the policy
 * table's limiters never see this route.
 */

const SoundSchema = z.string().min(1).max(120);

const notFound = (cacheControl: string) =>
  new Response(null, { status: 404, headers: { 'Cache-Control': cacheControl } });

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const limit = panelPictureLimiter.check(panelPictureLimitKey(getClientIP(request)));
  if (!limit.success) return createRateLimitResponse(limit);

  const { id } = await params;
  const def = getSynthDef(id);
  if (!def) return notFound('public, no-cache');

  const soundParam = new URL(request.url).searchParams.get('sound');
  let design: SynthDesign | null;
  let state: PictureState;
  let cacheControl: string;
  if (soundParam === null) {
    cacheControl = 'public, no-cache';
    design = await getListedSynthDesign(id);
    // the Default patch, as the synth page opens with no sound
    const panel = presetState(def);
    state = { values: panel.values, cables: panel.cables.map(({ from, to }) => [from, to]) };
  } else {
    cacheControl = 'private, no-cache';
    const slug = SoundSchema.safeParse(soundParam);
    if (!slug.success) return notFound(cacheControl);
    const served = await getServedSound(id, slug.data, await getCatalogueScope());
    design = served?.design ?? null;
    const panel = served ? presetState(def, served.preset) : null;
    state = {
      values: panel?.values ?? {},
      cables: (panel?.cables ?? []).map(({ from, to }) => [from, to]),
    };
  }
  if (!design) return notFound(cacheControl);

  const etag = pictureKey(def, design, state);
  const headers = { ETag: etag, 'Cache-Control': cacheControl };
  // A cache may send several tags, or `*`. If-None-Match compares weakly: `W/` on either side does not count.
  const opaque = (tag: string) => tag.trim().replace(/^W\//, '');
  const held = (request.headers.get('If-None-Match') ?? '').split(',').map(opaque);
  if (held.includes(opaque(etag)) || held.includes('*'))
    return new Response(null, { status: 304, headers });

  const png = await panelPicture(def, design, state);
  // A panel that will not draw has no picture; the hero shows the patch list without one.
  if (!png) return notFound(`${cacheControl.split(',')[0]}, max-age=${NOT_DRAWN_SECONDS}`);
  return new Response(new Uint8Array(png), {
    headers: { ...headers, 'Content-Type': 'image/png' },
  });
}
