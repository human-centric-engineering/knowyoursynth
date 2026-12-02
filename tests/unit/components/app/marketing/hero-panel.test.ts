/**
 * The panel picture the home page and the sound design lesson draw: kept once drawn, and a failure logged under the
 * page that asked for it, never kept, so the next visit tries again.
 *
 * @see components/app/marketing/hero-panel.tsx
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AppSynthDef } from '@/lib/app/synths/defs';

const { panelSvg, loggerError } = vi.hoisted(() => ({
  panelSvg: vi.fn(),
  loggerError: vi.fn(),
}));
vi.mock('@/components/app/sharing/panel-svg', () => ({ panelSvg }));
vi.mock('@/lib/logging', () => ({ logger: { error: loggerError } }));

// A stand-in definition: only its id and version reach the cache key, and the renderer is mocked.
const def = { id: 'model-d', version: 3 } as unknown as AppSynthDef;
const picture = { svg: '<svg/>', width: 2000, height: 716 };

// The cache lives for the module: a fresh module per case.
async function load() {
  vi.resetModules();
  return (await import('@/components/app/marketing/hero-panel')).drawHeroPanel;
}

beforeEach(() => {
  panelSvg.mockReset();
  loggerError.mockReset();
});

describe('drawHeroPanel', () => {
  it('draws once per synth and design, then serves what it kept', async () => {
    const draw = await load();
    panelSvg.mockReturnValue(picture);
    expect(await draw(def, 'faithful')).toBe(picture);
    expect(await draw(def, 'faithful')).toBe(picture);
    expect(panelSvg).toHaveBeenCalledTimes(1);
    expect(panelSvg).toHaveBeenCalledWith({ def, values: {}, cables: [], design: 'faithful' });

    await draw(def, 'neutral');
    expect(panelSvg).toHaveBeenCalledTimes(2);
  });

  it('logs a failure under the home page by default, and tries again next time', async () => {
    const draw = await load();
    const failure = new Error('no fonts');
    panelSvg.mockImplementationOnce(() => {
      throw failure;
    });
    expect(await draw(def, 'faithful')).toBeNull();
    expect(loggerError).toHaveBeenCalledWith('Home page: the panel could not be drawn', failure, {
      synthId: 'model-d',
    });
    panelSvg.mockReturnValue(picture);
    expect(await draw(def, 'faithful')).toBe(picture);
  });

  it('logs a failure under the page that asked', async () => {
    const draw = await load();
    panelSvg.mockImplementation(() => {
      throw new Error('no fonts');
    });
    expect(await draw(def, 'neutral', 'Sound design lesson')).toBeNull();
    expect(loggerError).toHaveBeenCalledWith(
      'Sound design lesson: the panel could not be drawn',
      expect.any(Error),
      { synthId: 'model-d' }
    );
  });
});
