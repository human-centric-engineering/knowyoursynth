// @vitest-environment happy-dom

/**
 * What a guest sees in place of Save and the tutor while sign-ups are by invitation (`f-try-me` t-403): §9's words,
 * Join the waitlist opening the form in a dialog over the page, and Sign in for someone already invited.
 *
 * @see components/app/try-me/guest-prompt.tsx
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  GUEST_PROMPTS,
  GuestPrompt,
  GuestPromptButton,
} from '@/components/app/try-me/guest-prompt';

const FORM = <form aria-label="The waitlist form" />;
const SIGN_IN = '/login?callbackUrl=%2Fsynths%2Fmodel-d';

describe('GuestPromptButton (Save)', () => {
  function setup() {
    render(
      <GuestPromptButton
        label="Save…"
        className="btn"
        copy={GUEST_PROMPTS.save}
        signInHref={SIGN_IN}
        waitlist={FORM}
      />
    );
    return { user: userEvent.setup(), save: screen.getByRole('button', { name: 'Save…' }) };
  }

  it('opens the prompt by the button: an account is needed, by invitation, with both ways on', async () => {
    const { user, save } = setup();
    expect(screen.queryByText(/needs an account/)).toBeNull();

    await user.click(save);

    expect(
      screen.getByText(
        'Saving a patch needs an account. Accounts are by invitation while the site is in preview.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText('The panel is kept in this browser in the meantime.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', SIGN_IN);
    expect(screen.getByRole('button', { name: 'Join the waitlist' })).toBeInTheDocument();
    // Not the form yet: it waits for Join.
    expect(screen.queryByRole('form', { name: 'The waitlist form' })).toBeNull();
  });

  it('opens the form in a dialog from Join, closing the prompt', async () => {
    const { user, save } = setup();
    await user.click(save);

    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));

    const dialog = screen.getByRole('dialog', { name: 'Join the waitlist' });
    expect(dialog).toHaveProperty('open', true);
    expect(dialog).toContainElement(screen.getByRole('form', { name: 'The waitlist form' }));
    await waitFor(() => expect(screen.queryByText(/needs an account/)).toBeNull());
  });

  it('puts focus back on the button when the dialog closes', async () => {
    const { user, save } = setup();
    await user.click(save);
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));

    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(document.activeElement).toBe(save));
    expect(screen.queryByRole('form', { name: 'The waitlist form' })).toBeNull();
  });

  it('closes the prompt on Escape, focus back on the button', async () => {
    const { user, save } = setup();
    await user.click(save);

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByText(/needs an account/)).toBeNull());
    expect(document.activeElement).toBe(save);
  });
});

describe('GuestPrompt (the tutor)', () => {
  it('says what the tutor does and that it needs an account, in place, with both ways on', async () => {
    render(<GuestPrompt copy={GUEST_PROMPTS.tutor} signInHref={SIGN_IN} waitlist={FORM} />);
    const user = userEvent.setup();

    expect(screen.getByText(GUEST_PROMPTS.tutor.lead)).toBeInTheDocument();
    expect(GUEST_PROMPTS.tutor.lead).toContain(
      'accounts are by invitation while the site is in preview'
    );
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', SIGN_IN);

    const join = screen.getByRole('button', { name: 'Join the waitlist' });
    await user.click(join);
    expect(screen.getByRole('dialog', { name: 'Join the waitlist' })).toContainElement(
      screen.getByRole('form', { name: 'The waitlist form' })
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(document.activeElement).toBe(join));
  });
});

describe('the waitlist dialog', () => {
  it("opens the form's portalled menus inside it, since a modal dialog makes the rest of the page inert", async () => {
    const form = (
      <Popover open>
        <PopoverTrigger>Owned synths help</PopoverTrigger>
        <PopoverContent>Any make and model, or none yet</PopoverContent>
      </Popover>
    );
    render(<GuestPrompt copy={GUEST_PROMPTS.tutor} signInHref={SIGN_IN} waitlist={form} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Join the waitlist' }));

    expect(screen.getByRole('dialog', { name: 'Join the waitlist' })).toContainElement(
      await screen.findByText('Any make and model, or none yet')
    );
  });

  it('keeps its Escape to itself, so the drawer that holds it stays open', async () => {
    const outer = vi.fn();
    render(
      <div ref={(el) => el?.addEventListener('keydown', outer)}>
        <GuestPrompt copy={GUEST_PROMPTS.tutor} signInHref={SIGN_IN} waitlist={FORM} />
      </div>
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    const dialog = screen.getByRole('dialog', { name: 'Join the waitlist' });

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(outer).not.toHaveBeenCalled();

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(outer).toHaveBeenCalledTimes(1);
  });
});
