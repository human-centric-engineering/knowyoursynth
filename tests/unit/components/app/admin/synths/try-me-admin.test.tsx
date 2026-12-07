// @vitest-environment happy-dom

/**
 * The try-me admin page (`f-try-me` t-402): lists families and lone synths in catalogue order, saves a family's state,
 * a lone synth's state, a synth's ticked sounds and the switch through the admin API, and shows what each save
 * answered; turning the switch off asks first; a refused save shows by its control.
 *
 * @see components/app/admin/synths/try-me-admin.tsx
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TryMeAdmin, releaseRows } from '@/components/app/admin/synths/try-me-admin';
import { apiClient, APIClientError } from '@/lib/api/client';
import type { AdminTryMe, AdminTryMeSynth } from '@/lib/app/catalogue/try-me-shape';

const readOnly = vi.hoisted(() => ({ value: false }));
vi.mock('@/components/admin/shared-settings-access', () => ({
  useSharedSettingsReadOnly: () => readOnly.value,
}));

vi.mock('@/lib/api/client', () => ({
  apiClient: { put: vi.fn() },
  APIClientError: class APIClientError extends Error {
    constructor(
      message: string,
      public code?: string,
      public status?: number,
      public details?: Record<string, unknown>
    ) {
      super(message);
    }
  },
}));
const put = vi.mocked(apiClient.put);

const synth = (over: Partial<AdminTryMeSynth> & { id: string }): AdminTryMeSynth => ({
  name: over.id,
  maker: 'Maker',
  listed: true,
  playable: true,
  state: 'coming-soon',
  familyId: null,
  sounds: [],
  ...over,
});

const DATA: AdminTryMe = {
  enabled: false,
  families: [
    { id: 'empty', name: 'Empty', state: 'coming-soon', synthIds: [] },
    { id: 'model-d', name: 'Model D', state: 'coming-soon', synthIds: ['d-mini', 'model-d'] },
  ],
  synths: [
    synth({
      id: 'teo-5',
      name: 'TEO-5',
      sounds: [
        { slug: 'bass', name: 'Bass', tryMe: true },
        { slug: 'lead', name: 'Lead', tryMe: false },
        { slug: 'pad', name: 'Pad', tryMe: false },
      ],
    }),
    synth({ id: 'model-d', name: 'Model D', familyId: 'model-d' }),
    synth({ id: 'juno', name: 'Juno', listed: false, playable: false }),
    synth({ id: 'd-mini', name: 'D Mini', familyId: 'model-d' }),
  ],
};

/** The list item a heading names. */
const row = (heading: string) => {
  const li = screen.getByRole('heading', { name: heading }).closest('li');
  if (!li) throw new Error(`no row for ${heading}`);
  return within(li);
};

beforeEach(() => {
  vi.clearAllMocks();
  readOnly.value = false;
});

describe('releaseRows', () => {
  it('puts a family where its first member sits, with its members in toggle order, and empty families last', () => {
    const rows = releaseRows(DATA).map((r) =>
      r.kind === 'family'
        ? `family:${r.family.id}[${r.members.map((m) => m.id).join(',')}]`
        : `synth:${r.synth.id}`
    );
    expect(rows).toEqual([
      'synth:teo-5',
      'family:model-d[d-mini,model-d]',
      'synth:juno',
      'family:empty[]',
    ]);
  });
});

describe('TryMeAdmin', () => {
  it('shows each family and lone synth with its state, and a family with no panel without a toggle', () => {
    render(<TryMeAdmin initial={DATA} />);
    expect(row('Model D family').getByText('Maker D Mini')).toBeTruthy();
    expect(
      row('Model D family')
        .getByRole('button', { name: 'Coming Soon' })
        .getAttribute('aria-pressed')
    ).toBe('true');
    expect(row('Maker Juno').getByText('Not listed')).toBeTruthy();
    expect(row('Maker Juno').getByText('No panel')).toBeTruthy();
    expect(row('Maker TEO-5').queryByText('No panel')).toBeNull();
    expect(row('Empty family').queryByRole('button', { name: 'Live' })).toBeNull();
    expect(row('Empty family').getByText(/nothing to release/)).toBeTruthy();
  });

  it('sets a family Live through its API and shows the saved state', async () => {
    put.mockResolvedValue({
      id: 'model-d',
      name: 'Model D',
      state: 'live',
      synthIds: ['d-mini', 'model-d'],
    });
    const user = userEvent.setup();
    render(<TryMeAdmin initial={DATA} />);

    await user.click(row('Model D family').getByRole('button', { name: 'Live' }));

    expect(put).toHaveBeenCalledWith('/api/v1/admin/synths/try-me/families/model-d', {
      body: { state: 'live' },
    });
    expect(
      row('Model D family').getByRole('button', { name: 'Live' }).getAttribute('aria-pressed')
    ).toBe('true');
    expect(row('Model D family').getByRole('status').textContent).toBe('Saved: Live.');
  });

  it('sets a lone synth through its own API', async () => {
    put.mockResolvedValue({ state: 'live' });
    const user = userEvent.setup();
    render(<TryMeAdmin initial={DATA} />);

    await user.click(row('Maker TEO-5').getByRole('button', { name: 'Live' }));

    expect(put).toHaveBeenCalledWith('/api/v1/admin/synths/try-me/synths/teo-5', {
      body: { state: 'live' },
    });
    expect(row('Maker TEO-5').getByRole('status').textContent).toBe('Saved: Live.');
  });

  it('shows a family whose members differ as mixed', () => {
    const mixed: AdminTryMe = {
      ...DATA,
      synths: DATA.synths.map((s) => (s.id === 'model-d' ? { ...s, state: 'live' } : s)),
    };
    render(<TryMeAdmin initial={mixed} />);
    expect(row('Model D family').getAllByText('Mixed').length).toBe(1);
    expect(row('Model D family').getByText(/Set the family again/)).toBeTruthy();
  });

  it('sends the whole set of ticked sounds, and shows the saved count', async () => {
    put.mockResolvedValue({ slugs: ['bass', 'pad'] });
    const user = userEvent.setup();
    render(<TryMeAdmin initial={DATA} />);
    const teo = row('Maker TEO-5');
    expect(teo.getByText(/Sounds guests get: 1 of 3/)).toBeTruthy();

    await user.click(teo.getByRole('checkbox', { name: 'Pad' }));
    expect(teo.getByText(/2 of 3 \(not saved\)/)).toBeTruthy();
    await user.click(teo.getByRole('button', { name: 'Save sounds for Maker TEO-5' }));

    expect(put).toHaveBeenCalledWith('/api/v1/admin/synths/try-me/synths/teo-5/sounds', {
      body: { slugs: ['bass', 'pad'] },
    });
    expect(teo.getByText('Saved: guests get 2 of 3.')).toBeTruthy();
    expect(teo.getByText(/Sounds guests get: 2 of 3$/)).toBeTruthy();
  });

  it('shows a refused sounds save beside its button and keeps the draft', async () => {
    put.mockRejectedValue(
      new APIClientError('Maker TEO-5 has no sound pad', 'VALIDATION_ERROR', 400)
    );
    const user = userEvent.setup();
    render(<TryMeAdmin initial={DATA} />);
    const teo = row('Maker TEO-5');

    await user.click(teo.getByRole('checkbox', { name: 'Pad' }));
    await user.click(teo.getByRole('button', { name: 'Save sounds for Maker TEO-5' }));

    expect(teo.getByText(/has no sound pad/)).toBeTruthy();
    expect(teo.getByRole('checkbox', { name: 'Pad' })).toHaveProperty('checked', true);
  });

  it('turns try-me mode on straight away and says so', async () => {
    put.mockResolvedValue({ enabled: true });
    const user = userEvent.setup();
    render(<TryMeAdmin initial={DATA} />);

    await user.click(screen.getByRole('switch'));

    expect(put).toHaveBeenCalledWith('/api/v1/admin/synths/try-me', { body: { enabled: true } });
    expect(screen.getByText('Try-me mode is on')).toBeTruthy();
    expect(screen.getByText(/Saved\. Try-me mode is on/)).toBeTruthy();
  });

  it('asks before turning try-me mode off, and saves nothing when told to keep it on', async () => {
    const user = userEvent.setup();
    render(<TryMeAdmin initial={{ ...DATA, enabled: true }} />);

    await user.click(screen.getByRole('switch'));
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Keep it on' }));

    expect(put).not.toHaveBeenCalled();
    expect(screen.getByText('Try-me mode is on')).toBeTruthy();
  });

  it('turns try-me mode off once confirmed', async () => {
    put.mockResolvedValue({ enabled: false });
    const user = userEvent.setup();
    render(<TryMeAdmin initial={{ ...DATA, enabled: true }} />);

    await user.click(screen.getByRole('switch'));
    await user.click(screen.getByRole('button', { name: 'Turn it off' }));

    expect(put).toHaveBeenCalledWith('/api/v1/admin/synths/try-me', { body: { enabled: false } });
    expect(screen.getByText('Try-me mode is off')).toBeTruthy();
  });

  it('disables every control for an admin who may not change shared settings', () => {
    readOnly.value = true;
    render(<TryMeAdmin initial={DATA} />);
    expect(screen.getByRole('switch')).toHaveProperty('disabled', true);
    expect(row('Maker TEO-5').getByRole('button', { name: 'Live' })).toHaveProperty(
      'disabled',
      true
    );
    expect(row('Maker TEO-5').getByRole('checkbox', { name: 'Bass' })).toHaveProperty(
      'disabled',
      true
    );
  });
});
