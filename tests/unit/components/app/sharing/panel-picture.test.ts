/**
 * A synth's panel as a large picture, for the try-me home page's hero (`f-try-me` t-405). Pins:
 *
 * - it is the panel with the values and cables given, in the design given, fitted to the picture box;
 * - one is drawn once, and again only when what it shows changes (values, cables, design or synth);
 * - a failed drawing is null, logged, and not tried again meanwhile.
 *
 * Each test loads the module afresh, so it starts with nothing kept.
 *
 * @see components/app/sharing/panel-picture.ts
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { panelPng, loggerError } = vi.hoisted(() => ({ panelPng: vi.fn(), loggerError: vi.fn() }));
vi.mock('@/components/app/sharing/panel-image', () => ({ panelPng }));
vi.mock('@/lib/logging', () => ({ logger: { error: loggerError } }));

import type * as Picture from '@/components/app/sharing/panel-picture';
import { getSynthDef } from '@/lib/app/synths/defs';

const modelD = getSynthDef('model-d')!;
const START = { values: {}, cables: [] };
const PATCHED = { values: { cutoff: 0.2 }, cables: [] };

let picture: typeof Picture;
beforeEach(async () => {
  vi.clearAllMocks();
  panelPng.mockResolvedValue({ png: Buffer.from('png'), width: 1200, height: 400 });
  vi.resetModules();
  picture = await import('@/components/app/sharing/panel-picture');
});

describe('panelPicture', () => {
  it('draws the panel with the values and cables given, inside the picture box', async () => {
    expect(await picture.panelPicture(modelD, 'neutral', PATCHED)).toEqual(Buffer.from('png'));
    expect(panelPng).toHaveBeenCalledExactlyOnceWith({
      def: modelD,
      values: PATCHED.values,
      cables: [],
      design: 'neutral',
      box: picture.PICTURE_BOX,
    });
  });

  it('draws one once, and again only when what it shows changes', async () => {
    await picture.panelPicture(modelD, 'neutral', START);
    await picture.panelPicture(modelD, 'neutral', { values: {}, cables: [] });
    expect(panelPng).toHaveBeenCalledTimes(1);
    await picture.panelPicture(modelD, 'neutral', PATCHED);
    await picture.panelPicture(modelD, 'faithful', PATCHED);
    expect(panelPng).toHaveBeenCalledTimes(3);
    expect(picture.pictureKey(modelD, 'neutral', START)).not.toBe(
      picture.pictureKey(modelD, 'neutral', PATCHED)
    );
  });

  it('answers null for a panel that will not draw, logs it, and does not try again meanwhile', async () => {
    panelPng.mockRejectedValue(new Error('no rasteriser'));
    expect(await picture.panelPicture(modelD, 'neutral', START)).toBeNull();
    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(await picture.panelPicture(modelD, 'neutral', START)).toBeNull();
    expect(panelPng).toHaveBeenCalledTimes(1);
  });
});
