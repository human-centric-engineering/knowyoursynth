'use client';

/**
 * What a guest sees in place of what Save and the tutor would do while sign-ups are by invitation (`f-try-me` t-403,
 * `.context/app/planning/site-copy.md` §9 and §16): a short prompt that says an account is needed and how to get one,
 * with **Join the waitlist**, which opens the form in a dialog over the page so the panel stays where it is, and
 * **Sign in**, for someone already invited.
 *
 * The form is the page's (`guestWaitlist`, rendered on the server), passed in: the page hands one over only for a guest
 * while sign-ups are by invitation and the app has a waitlist. Without one, nothing here is shown.
 *
 * Not portalled, either of them: the Save button sits in the player, which can go full screen, and anything rendered
 * into the page's body would stay behind it. The dialog is a native modal `<dialog>`, which the browser puts above a
 * full-screen element.
 */

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import Link from 'next/link';
import * as Popover from '@radix-ui/react-popover';

import { useDialog } from '@/components/app/synth/use-dialog';
import { PortalContainerContext } from '@/components/ui/portal-container';

/** The prompt's words: what needs an account, then a line under the two ways on, if any. */
export interface GuestPromptCopy {
  lead: string;
  note?: string;
}

/** §9's prompts, one for each control a guest meets. */
export const GUEST_PROMPTS = {
  save: {
    lead: 'Saving a patch needs an account. Accounts are by invitation while the site is in preview.',
    // True while the panel store keeps a guest's panel across reloads (`components/app/synth/storage.ts`).
    note: 'The panel is kept in this browser in the meantime.',
  },
  share: {
    lead: 'Sharing a patch needs an account. Accounts are by invitation while the site is in preview.',
  },
  tutor: {
    lead: 'The tutor explains the patch on the panel, suggests changes you can apply and undo, and designs new patches with a lesson. It needs an account, and accounts are by invitation while the site is in preview.',
  },
} as const satisfies Record<string, GuestPromptCopy>;

const linkClass = 'text-(--kys-guide-text) underline underline-offset-2 hover:opacity-80';

/** The waitlist form in a modal dialog. Closing it (Escape, ×, the backdrop) puts focus on `returnTo`. */
function WaitlistDialog({
  open,
  onClose,
  waitlist,
  returnTo,
}: {
  open: boolean;
  onClose: () => void;
  waitlist: ReactNode;
  returnTo: RefObject<HTMLElement | null>;
}) {
  const { ref, close } = useDialog(open);
  // Its own id: a guest's page has two of these, Save's and the tutor's.
  const headingId = useId();
  // The form's menus (its select, its help) open inside the dialog: a modal one makes the rest of the page inert.
  const [host, setHost] = useState<HTMLDialogElement | null>(null);
  const hostRef = useCallback(
    (node: HTMLDialogElement | null) => {
      ref.current = node;
      setHost(node);
    },
    [ref]
  );
  // Escape closes the dialog and nothing more: the tutor's drawer, which holds it, closes on an Escape that reaches it.
  // Not prevented, since that would stop the dialog closing.
  useEffect(() => {
    if (!host) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') e.stopPropagation();
    };
    host.addEventListener('keydown', onKey);
    return () => host.removeEventListener('keydown', onKey);
  }, [host]);
  return (
    <dialog
      ref={hostRef}
      aria-labelledby={headingId}
      onClose={() => {
        onClose();
        returnTo.current?.focus();
      }}
      className="m-auto max-h-[calc(100vh-32px)] w-[min(520px,calc(100vw-32px))] overflow-y-auto rounded-2xl border border-(--kys-line) bg-(--kys-ground) p-0 text-(--kys-text) shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-2 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={headingId} className="kys-title">
            Join the waitlist
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="-mr-1 px-1 text-2xl leading-none text-(--kys-muted) hover:text-(--kys-text)"
          >
            ×
          </button>
        </div>
        {/* Only while open, so the form's fields are on the page once. */}
        <PortalContainerContext.Provider value={host}>
          {open && waitlist}
        </PortalContainerContext.Provider>
      </div>
    </dialog>
  );
}

/** The prompt's words and its two ways on. `onJoin` opens the form. */
function PromptBody({
  copy,
  signInHref,
  onJoin,
  joinRef,
}: {
  copy: GuestPromptCopy;
  signInHref: string;
  onJoin: () => void;
  joinRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div className="flex flex-col gap-2 text-sm text-(--kys-muted)">
      <p>{copy.lead}</p>
      <p>
        <button
          ref={joinRef}
          type="button"
          onClick={onJoin}
          className="font-semibold text-(--kys-guide-text) underline underline-offset-2 hover:opacity-80"
        >
          Join the waitlist
        </button>
        {' · '}Already invited?{' '}
        <Link href={signInHref} className={linkClass}>
          Sign in
        </Link>
      </p>
      {copy.note && <p className="text-[13px] text-(--kys-faint)">{copy.note}</p>}
    </div>
  );
}

/** The prompt in place, where the control's own body would be (the tutor's panel). */
export function GuestPrompt({
  copy,
  signInHref,
  waitlist,
}: {
  copy: GuestPromptCopy;
  signInHref: string;
  waitlist: ReactNode;
}) {
  const [joining, setJoining] = useState(false);
  const join = useRef<HTMLButtonElement>(null);
  return (
    <>
      <PromptBody
        copy={copy}
        signInHref={signInHref}
        onJoin={() => setJoining(true)}
        joinRef={join}
      />
      <WaitlistDialog
        open={joining}
        onClose={() => setJoining(false)}
        waitlist={waitlist}
        returnTo={join}
      />
    </>
  );
}

/**
 * A control's button that opens the prompt in a popover anchored to it (Save). Escape closes the popover, and the
 * dialog the popover opens, and focus comes back to the button either way.
 */
export function GuestPromptButton({
  label,
  icon,
  className,
  copy,
  signInHref,
  waitlist,
}: {
  label: string;
  /** Drawn before its word. */
  icon?: ReactNode;
  className: string;
  copy: GuestPromptCopy;
  signInHref: string;
  waitlist: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger ref={button} type="button" className={className}>
          {icon}
          {label}
        </Popover.Trigger>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={6}
          aria-label={label}
          className="z-50 w-[min(320px,calc(100vw-32px))] rounded-xl border border-(--kys-line) bg-(--kys-raised) p-3.5 shadow-2xl"
        >
          <PromptBody
            copy={copy}
            signInHref={signInHref}
            onJoin={() => {
              setOpen(false);
              setJoining(true);
            }}
          />
        </Popover.Content>
      </Popover.Root>
      <WaitlistDialog
        open={joining}
        onClose={() => setJoining(false)}
        waitlist={waitlist}
        returnTo={button}
      />
    </>
  );
}
