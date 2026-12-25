import { LRUCache } from 'lru-cache';

import { drawSlot, loadDrawingCode } from '@/components/app/sharing/drawing';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import type { CablePair, SynthDef } from '@/lib/app/synths/contract';
import { computeETag } from '@/lib/api/etag';
import { logger } from '@/lib/logging';

/**
 * A synth's panel as a large PNG, at its starting values or at one of its library sounds: the home page's hero
 * picture (`f-try-me` t-405), which changes as a guest picks a synth and a patch. Drawn by the share card's renderer
 * (`panelPng`) through the queue every server-drawn panel shares (`drawing.ts`). Server only.
 *
 * A picture rather than the panel's SVG written into the page: one panel's SVG is 100–280 KB, and the hero offers every
 * live synth's ticked patches, so only the one being looked at is fetched.
 *
 * Kept in memory under a hash of what it is drawn from (`pictureKey`): the values and cables, not the sound's name, so a
 * sound whose panel changes is a new picture and every guest asking for one patch shares one drawing. One that would
 * not draw is not tried again for `NOT_DRAWN_SECONDS` (the thumbnail's).
 */

/**
 * The box a picture fits inside. The home page shows it up to 1,312 px wide, so this is sharp there on an ordinary
 * screen and close to it on a high-density one, at about 450 KB (700 KB for the busiest panels). Twice the width would
 * be over 1 MB.
 */
export const PICTURE_BOX = { width: 1800, height: 900 } as const;

/** Bumped when the way pictures are drawn changes without the panel changing, so a browser is sent the new one. */
const PICTURE_DRAWING = 1;

/** What a picture shows: control values and cables, as `panelSvg` takes them. Empty is the panel at its start. */
export interface PictureState {
  values: Record<string, unknown>;
  cables: CablePair[];
}

/** What a picture is drawn from, hashed: its ETag, and its key in memory. */
export function pictureKey(def: SynthDef, design: SynthDesign, state: PictureState): string {
  return computeETag({
    picture: def.id,
    version: def.version,
    design,
    values: state.values,
    cables: state.cables,
    box: PICTURE_BOX,
    drawing: PICTURE_DRAWING,
  });
}

interface DrawInput {
  def: SynthDef;
  design: SynthDesign;
  state: PictureState;
}

/** A picture, or undefined when it could not be drawn (logged), which is never kept. */
async function draw({ def, design, state }: DrawInput): Promise<Buffer | undefined> {
  try {
    const { panelPng } = await loadDrawingCode();
    const { png } = await drawSlot(() =>
      panelPng({ def, values: state.values, cables: state.cables, design, box: PICTURE_BOX })
    );
    return png;
  } catch (err) {
    logger.error('Panel picture: the panel could not be drawn', err, { synthId: def.id });
    return undefined;
  }
}

/** The drawn pictures: about half a megabyte each, so the hundred or so asked for most stay. */
const kept = new LRUCache<string, Buffer, DrawInput>({
  max: 200,
  maxSize: 64 * 1024 * 1024,
  sizeCalculation: (png) => png.length,
  fetchMethod: (_key, _stale, { context }) => draw(context),
  // A drawing whose entry is pushed out before it finishes still answers its request, rather than rejecting.
  ignoreFetchAbort: true,
});

/** How long a picture that would not draw is not tried again. */
export const NOT_DRAWN_SECONDS = 600;

const notDrawn = new LRUCache<string, true>({ max: 256, ttl: NOT_DRAWN_SECONDS * 1000 });

/** The panel picture as PNG bytes, or null when it could not be drawn (now, or in the last ten minutes). */
export async function panelPicture(
  def: SynthDef,
  design: SynthDesign,
  state: PictureState
): Promise<Buffer | null> {
  const key = pictureKey(def, design, state);
  if (notDrawn.has(key)) return null;
  const png = await kept.fetch(key, { context: { def, design, state } });
  if (!png) notDrawn.set(key, true);
  return png ?? null;
}
