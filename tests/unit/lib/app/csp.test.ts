/**
 * The CSP's `frame-src` carries the embed players (`f-videos-and-links` t-182).
 *
 * The real seam, not a mock: the production header has to let the five players load, and nothing else. The filter
 * itself is the platform's (`tests/unit/lib/security/headers-app-frame-src.test.ts`).
 *
 * And `connect-src` carries Google Analytics' hosts, only with a measurement ID (`f-prelaunch-site` t-399).
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMBED_ORIGINS } from '@/lib/app/links/providers';

async function loadHeaders() {
  vi.resetModules();
  return import('@/lib/security/headers');
}

describe('frame-src for the embed players', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('carries every embed origin, and only those beside self, in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const { getCSP, getCSPConfig } = await loadHeaders();

    expect(getCSPConfig()['frame-src']).toEqual(["'self'", ...EMBED_ORIGINS]);
    expect(getCSP()).toContain(
      "frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com https://open.spotify.com https://bandcamp.com https://w.soundcloud.com"
    );
  });

  it('carries them in development too', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const { getCSPConfig } = await loadHeaders();

    expect(getCSPConfig()['frame-src']).toEqual(["'self'", ...EMBED_ORIGINS]);
  });
});

describe('Google Analytics', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('may load its script and send to its hosts in production once a measurement ID is set', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST');
    const { getCSPConfig } = await loadHeaders();
    const config = getCSPConfig();

    expect(config['script-src']).toContain('https://www.googletagmanager.com');
    expect(config['connect-src']).toEqual(
      expect.arrayContaining([
        'https://*.google-analytics.com',
        'https://www.googletagmanager.com',
        'https://analytics.google.com',
        'https://*.analytics.google.com',
      ])
    );
  });

  it('is not allowed anywhere without one', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', '');
    const { getCSP } = await loadHeaders();

    expect(getCSP()).not.toMatch(/google/);
  });
});
