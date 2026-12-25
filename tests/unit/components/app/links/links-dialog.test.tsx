// @vitest-environment happy-dom

/**
 * A synth's videos and links in a dialog (`f-player-frame` t-453): read once it is opened, gone when it closes.
 *
 * @see components/app/links/links-dialog.tsx
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { LinksDialog } from '@/components/app/links/links-dialog';

const get = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: { get },
}));

const dialog = (open: boolean, onClose = vi.fn()) => (
  <LinksDialog
    synth={{ id: 'model-d', maker: 'Behringer', name: 'Model D' }}
    summary={{ count: 2, kinds: [] }}
    open={open}
    onClose={onClose}
  />
);

beforeEach(() => get.mockReset().mockResolvedValue([]));

describe('LinksDialog', () => {
  it('asks for the links only once it is open, and names itself for the synth', async () => {
    const { rerender } = render(dialog(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(get).not.toHaveBeenCalled();
    rerender(dialog(true));
    const shown = screen.getByRole('dialog', { name: 'Videos and links' });
    expect(within(shown).getByText('Behringer Model D')).toBeTruthy();
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1));
  });

  it('closes from its button', () => {
    const onClose = vi.fn();
    render(dialog(true, onClose));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});
