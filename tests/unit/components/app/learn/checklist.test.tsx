// @vitest-environment happy-dom

/**
 * The lesson's first-look checklist (`f-learn` t-375): a tick is kept in the browser, so it is still there when the
 * page is opened again, and "Show me" hands the step's controls to the lesson.
 *
 * @see components/app/learn/checklist.tsx
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Checklist, CHECKLIST_STORAGE_KEY } from '@/components/app/learn/checklist';
import { CHECKLIST } from '@/lib/app/learn/lesson';

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe('first-look checklist', () => {
  it('keeps a tick across a remount', async () => {
    const user = userEvent.setup();
    const first = render(<Checklist onShow={() => {}} />);
    const box = screen.getByRole('checkbox', { name: /Make it lower, then higher/ });
    expect(box).not.toBeChecked();
    await user.click(box);
    expect(box).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    first.unmount();

    render(<Checklist onShow={() => {}} />);
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: /Make it lower, then higher/ })).toBeChecked()
    );
    expect(screen.getByRole('checkbox', { name: /Spot the three stages/ })).not.toBeChecked();
    expect(JSON.parse(window.localStorage.getItem(CHECKLIST_STORAGE_KEY) ?? '[]')).toEqual([
      'octave',
    ]);
  });

  it('forgets a tick taken off', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(['octave', 'waves']));
    render(<Checklist onShow={() => {}} />);
    const box = screen.getByRole('checkbox', { name: /Try each waveform/ });
    await waitFor(() => expect(box).toBeChecked());
    await user.click(box);
    expect(JSON.parse(window.localStorage.getItem(CHECKLIST_STORAGE_KEY) ?? '[]')).toEqual([
      'octave',
    ]);
  });

  it('hands "Show me" the step it belongs to', async () => {
    const user = userEvent.setup();
    const onShow = vi.fn();
    render(<Checklist onShow={onShow} />);
    await user.click(screen.getAllByRole('button', { name: 'Show me' })[3]);
    expect(onShow).toHaveBeenCalledWith(CHECKLIST[3]);
  });
});
