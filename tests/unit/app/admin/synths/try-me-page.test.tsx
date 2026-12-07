// @vitest-environment happy-dom

/**
 * Admin — the try-me preview (`f-try-me` t-402): the controls over what `GET /api/v1/admin/synths/try-me` answers, and
 * a message in their place when the answer could not be read or does not have the shape the page expects.
 *
 * @see app/admin/synths/try-me/page.tsx
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockServerFetch = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/server-fetch', () => ({
  serverFetch: mockServerFetch,
  parseApiResponse: async (res: Response) => res.json(),
}));

vi.mock('@/lib/api/client', () => ({
  apiClient: { put: vi.fn() },
  APIClientError: class APIClientError extends Error {},
}));

vi.mock('@/components/admin/shared-settings-access', () => ({
  useSharedSettingsReadOnly: () => false,
  SharedSettingsReadOnlyNotice: () => null,
}));

const mockLogger = vi.hoisted(() => ({ error: vi.fn(), info: vi.fn(), warn: vi.fn() }));
vi.mock('@/lib/logging', () => ({ logger: mockLogger }));

import TryMeAdminPage from '@/app/admin/synths/try-me/page';

const ok = (data: unknown) =>
  new Response(JSON.stringify({ success: true, data }), { status: 200 });

const DATA = {
  enabled: true,
  families: [],
  synths: [
    {
      id: 'teo-5',
      name: 'TEO-5',
      maker: 'Oberheim',
      listed: true,
      playable: true,
      state: 'live',
      familyId: null,
      sounds: [{ slug: 'bass', name: 'Bass', tryMe: true }],
    },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('TryMeAdminPage', () => {
  it('shows the switch, the synths and the runbook from the admin API', async () => {
    mockServerFetch.mockResolvedValue(ok(DATA));
    render(await TryMeAdminPage());
    expect(mockServerFetch).toHaveBeenCalledWith('/api/v1/admin/synths/try-me');
    expect(screen.getByText('Try-me mode is on')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Oberheim TEO-5' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Releasing a synth' })).toBeInTheDocument();
  });

  it('says so in place of the controls when the API refuses', async () => {
    mockServerFetch.mockResolvedValue(new Response('{}', { status: 500 }));
    render(await TryMeAdminPage());
    expect(screen.getByRole('alert')).toHaveTextContent('could not be loaded');
    expect(screen.queryByRole('switch')).toBeNull();
    expect(mockLogger.error).toHaveBeenCalledWith('try-me admin: the API refused', undefined, {
      status: 500,
    });
  });

  it('logs and says so when the API answers with an error', async () => {
    mockServerFetch.mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: { code: 'X', message: 'no' } }), {
        status: 200,
      })
    );
    render(await TryMeAdminPage());
    expect(screen.getByRole('alert')).toHaveTextContent('could not be loaded');
    expect(mockLogger.error).toHaveBeenCalledWith(
      'try-me admin: the API answered with an error',
      undefined,
      { error: { code: 'X', message: 'no' } }
    );
  });

  it('says so when the answer does not have the expected shape', async () => {
    mockServerFetch.mockResolvedValue(ok({ enabled: 'yes' }));
    render(await TryMeAdminPage());
    expect(screen.getByRole('alert')).toHaveTextContent('could not be loaded');
    expect(mockLogger.error).toHaveBeenCalledWith(
      'try-me admin: the answer has the wrong shape',
      expect.anything()
    );
  });

  it('logs and says so when the fetch throws', async () => {
    mockServerFetch.mockRejectedValue(new Error('down'));
    render(await TryMeAdminPage());
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(mockLogger.error).toHaveBeenCalledWith('try-me admin: fetch failed', expect.any(Error));
  });
});
