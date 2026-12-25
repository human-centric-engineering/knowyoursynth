// @vitest-environment happy-dom

/**
 * **Copy the link** (`f-site-look` t-469), on the strip over a shared patch or pattern and on a public profile.
 *
 * @see components/app/sharing/copy-link.tsx · components/app/sharing/shared-sound-strip.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import { CopyLink } from '@/components/app/sharing/copy-link';

const clipboard = (writeText: (text: string) => Promise<void>) =>
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CopyLink', () => {
  it('copies the whole address and says so', async () => {
    const writeText = vi.fn(async () => undefined);
    clipboard(writeText);
    render(<CopyLink href="/synths/model-d/s/abcdefghjk" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy the link' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Link copied.');
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/synths/model-d/s/abcdefghjk`);
  });

  it('says what to do when the browser refuses', async () => {
    clipboard(async () => Promise.reject(new Error('denied')));
    render(<CopyLink href="/u/moog_fan" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy the link' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Copy it from the address bar/);
  });
});
