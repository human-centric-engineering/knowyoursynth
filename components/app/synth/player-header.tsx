'use client';

/**
 * The player's one row over the panel, from 1024 px up (`f-player-frame` t-453).
 *
 * On the left what is being played: the mark (home), the synth's name, which opens the list of synths, its versions
 * where it is one of a family, and About (what it is, its history, what is not modelled, its videos and links). On the
 * right what can be done with it: Save, Share, Ask the tutor, and one menu for the rest of the site: the account, the
 * theme, the other pages and the legal links. The site's own header and footer are not drawn over and under it
 * (`player-frame.css`), so everything they hold is in that menu.
 *
 * Nothing here is portalled to the page's body: the player can go full screen, and only what is inside it is drawn
 * then. Menus go into the full-screen element while there is one, and the forms open in the header itself.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import Link from 'next/link';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, MessageCircle, Save, Share, UserRound } from 'lucide-react';

import { FooterAttribution } from '@/components/layouts/footer-attribution';
import { KnobMark } from '@/components/app/brand/knob-mark';
import { GUEST_PROMPTS, GuestPromptButton } from '@/components/app/try-me/guest-prompt';
import { SoundSharing } from '@/components/app/sharing/sound-sharing';
import type { SharedCopyResult } from '@/components/app/sharing/shared-sound-strip';
import { SoundActions, type SoundActionsProps } from '@/components/app/synth/my-sounds';
import { synthHref } from '@/components/app/synth/routes';
import { PlayerTip } from '@/components/app/synth/player-tip';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/hooks/use-theme';
import { EVENTS, useAnalytics } from '@/lib/analytics';
import { protectedNavItems } from '@/lib/app/protected-nav';
import { footerLegalItems, footerNavItems, publicNavItems } from '@/lib/app/public-nav';
import { AUTH_LANDING_ROUTE } from '@/lib/auth-landing/route';
import { authClient, useSession } from '@/lib/auth/client';
import { isPlatformAdmin } from '@/lib/auth/roles';
import { BRAND } from '@/lib/brand';
import { useConsent } from '@/lib/consent';
import { resolveFooterCopyright } from '@/lib/footer/copyright';
import {
  DEFAULT_FOOTER_LEGAL,
  DEFAULT_FOOTER_NAV,
  DEFAULT_PUBLIC_NAV,
} from '@/lib/public-nav/types';
import { getInitials } from '@/lib/utils/initials';

/** The full-screen element while there is one, which is all that is drawn then; else the page's body. */
const container = () =>
  typeof document === 'undefined' ? undefined : (document.fullscreenElement ?? undefined);

/** A header menu's content, drawn as the site's menus are and shown over a full-screen player too. */
function HeaderMenu({ align, children }: { align: 'start' | 'end'; children: ReactNode }) {
  return (
    <DropdownMenuPrimitive.Portal container={container()}>
      <DropdownMenuPrimitive.Content
        align={align}
        sideOffset={6}
        collisionPadding={12}
        className="ui-menu kys-head-menu z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto border"
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}

/** What the About menu opens, each a dialog of the page's. One left out is not in the menu. */
export interface AboutMenuProps {
  /** One line on what the synth is, at the menu's head. */
  heritage: string;
  onAbout: () => void;
  onHistory?: () => void;
  onLimits: () => void;
  /** What the patch on the panel is, in the words it came with. */
  onPatch?: () => void;
  onLinks?: () => void;
  className?: string;
}

/** Everything there is to read about the synth, behind one word. */
export function AboutMenu({
  heritage,
  onAbout,
  onHistory,
  onLimits,
  onPatch,
  onLinks,
  className = 'kys-head-btn',
}: AboutMenuProps) {
  // Held here, so the menu renders again as it opens and finds the full-screen player, if one is showing.
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // Each opens a dialog. Closed, a dialog gives focus back to what had it, a menu item that has gone by then: so it is
  // given to the menu's button. The event does not bubble, hence the capture.
  const opens = (dialog: () => void) => {
    document.addEventListener('close', () => button.current?.focus(), {
      capture: true,
      once: true,
    });
    dialog();
  };
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger ref={button} className={className}>
        About
        <ChevronDown size={17} aria-hidden="true" />
      </DropdownMenuTrigger>
      <HeaderMenu align="start">
        <DropdownMenuLabel className="max-w-[300px] leading-snug">{heritage}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => opens(onAbout)}>About this synth</DropdownMenuItem>
        {onPatch && (
          <DropdownMenuItem onSelect={() => opens(onPatch)}>About this patch</DropdownMenuItem>
        )}
        {onHistory && (
          <DropdownMenuItem onSelect={() => opens(onHistory)}>History</DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => opens(onLimits)}>What is not modelled</DropdownMenuItem>
        {onLinks && (
          <DropdownMenuItem onSelect={() => opens(onLinks)}>Videos and links</DropdownMenuItem>
        )}
      </HeaderMenu>
    </DropdownMenu>
  );
}

const THEMES = [
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['device', 'As this device'],
] as const;

/** The site's pages: its menu, then the ones its footer has, as neither is drawn round the player. */
const sitePages = [
  ...(publicNavItems ?? DEFAULT_PUBLIC_NAV),
  ...(footerNavItems ?? DEFAULT_FOOTER_NAV),
];
/** Where someone signed in lands: their synths. */
const landing = protectedNavItems?.find((item) => item.href === AUTH_LANDING_ROUTE);

/** What the site's menu holds. Its own component so what it reads is read only while it is open. */
function SiteMenuItems({ signInHref, home }: { signInHref: string; home: boolean }) {
  const { data: session } = useSession();
  const { choice, setTheme, clearTheme } = useTheme();
  const { openPreferences } = useConsent();
  const { track, reset } = useAnalytics();
  const user = session?.user;
  const copyright = resolveFooterCopyright(new Date().getFullYear(), BRAND.legalName);

  const signOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: async () => {
          await track(EVENTS.USER_LOGGED_OUT);
          await reset();
          // A full load, as the site's own account menu does: pages drawn for the signed-in user are not kept (#707).
          window.location.href = '/';
        },
      },
    });
  };

  return (
    <>
      {user ? (
        <>
          <DropdownMenuLabel className="max-w-[260px] truncate">{user.name}</DropdownMenuLabel>
          {landing && (
            <DropdownMenuItem asChild>
              <Link href={landing.href}>{landing.label}</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link href="/profile">Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">Settings</Link>
          </DropdownMenuItem>
          {isPlatformAdmin(user) && (
            <DropdownMenuItem asChild>
              <Link href="/admin">Admin</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => void signOut()}>Sign out</DropdownMenuItem>
        </>
      ) : (
        <>
          <DropdownMenuItem asChild>
            <Link href={signInHref}>Sign in</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/signup">Create an account</Link>
          </DropdownMenuItem>
        </>
      )}
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Theme</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        aria-label="Theme"
        className="kys-head-themes"
        value={choice ?? 'device'}
        onValueChange={(to) => {
          if (to === 'light' || to === 'dark') setTheme(to);
          else clearTheme();
        }}
      >
        {THEMES.map(([value, word]) => (
          <DropdownMenuRadioItem key={value} value={value} onSelect={(e) => e.preventDefault()}>
            {word}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <div className="kys-head-pages">
        {home && (
          <DropdownMenuItem asChild>
            <Link href="/">Home</Link>
          </DropdownMenuItem>
        )}
        {sitePages.map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link href={item.href}>{item.label}</Link>
          </DropdownMenuItem>
        ))}
      </div>
      <DropdownMenuSeparator />
      <div className="kys-head-legal">
        {(footerLegalItems ?? DEFAULT_FOOTER_LEGAL).map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link href={item.href}>{item.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem
          onSelect={() => {
            // Its dialog is on the page's body, which a full-screen player hides.
            if (document.fullscreenElement) void document.exitFullscreen();
            openPreferences();
          }}
        >
          Cookie Preferences
        </DropdownMenuItem>
      </div>
      {copyright && <FooterAttribution line={copyright} />}
    </>
  );
}

/** The rest of the site from the player: the account, the theme, the other pages, and what a footer owes a page. */
export function SiteMenu({
  name,
  image = null,
  signInHref,
  home = false,
}: {
  name: string | null;
  /** The visitor's picture; their initials without one. */
  image?: string | null;
  signInHref: string;
  /** Home among the pages: on the phone player, whose row has no room for the mark on the smallest screens. */
  home?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger className="kys-head-you" aria-label="Account, theme and site">
        {name ? (
          <Avatar aria-hidden="true" className="h-full w-full">
            <AvatarImage src={image || undefined} alt="" />
            <AvatarFallback className="bg-transparent">{getInitials(name)}</AvatarFallback>
          </Avatar>
        ) : (
          <UserRound size={18} aria-hidden="true" />
        )}
      </DropdownMenuTrigger>
      <HeaderMenu align="end">
        <SiteMenuItems signInHref={signInHref} home={home} />
      </HeaderMenu>
    </DropdownMenu>
  );
}

/** One of the header's two forms: a button and what opens under it, in the header rather than in the page's body. */
function HeaderPop({
  label,
  word,
  icon,
  disabled,
  open,
  onOpen,
  children,
}: {
  label: string;
  word: string;
  icon: ReactNode;
  disabled: boolean;
  open: boolean;
  onOpen: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Popover.Root open={open} onOpenChange={onOpen}>
      <Popover.Trigger
        type="button"
        className="kys-head-btn"
        aria-label={label}
        disabled={disabled}
      >
        {icon}
        {word}
      </Popover.Trigger>
      <Popover.Content
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={12}
        aria-label={label}
        className="kys-head-pop kys-scroll z-50"
        // Straight to what is to be typed, where there is something, not to the help beside its name.
        onOpenAutoFocus={(e) => {
          const field = e.target instanceof Element ? e.target.querySelector('input') : null;
          if (!field) return;
          e.preventDefault();
          field.focus();
        }}
      >
        {children}
      </Popover.Content>
    </Popover.Root>
  );
}

export interface PatchMenusProps extends Omit<
  SoundActionsProps,
  'signInHref' | 'waitlist' | 'signedIn' | 'buttonClass' | 'sharing' | 'startOpen'
> {
  signedIn: boolean;
  signInHref: string;
  waitlist?: ReactNode;
  /** Not known yet whose patch is on the panel, so neither can be offered. */
  waiting: boolean;
  /** The patch as one line: its name, and whose it is. */
  patchName: string;
  /** Someone else's shared patch is on the panel: saving it is saving a copy, which credits it. */
  shared: { href: string; own: boolean; onCopy: () => Promise<SharedCopyResult> } | null;
  buttonClass: string;
}

/** Save and Share: what keeps the panel as a patch, and what passes it on. */
export function PatchMenus({
  signedIn,
  signInHref,
  waitlist,
  waiting,
  patchName,
  shared,
  buttonClass,
  ...sound
}: PatchMenusProps) {
  const [shown, setShown] = useState<'save' | 'share' | null>(null);
  const opens = (which: 'save' | 'share') => (on: boolean) =>
    setShown((now) => (on ? which : now === which ? null : now));
  const saveIcon = <Save size={18} strokeWidth={1.7} aria-hidden="true" />;
  const shareIcon = <Share size={18} strokeWidth={1.7} aria-hidden="true" />;

  if (!signedIn && !waiting)
    return waitlist ? (
      <>
        <GuestPromptButton
          label="Save"
          icon={saveIcon}
          className="kys-head-btn"
          copy={GUEST_PROMPTS.save}
          signInHref={signInHref}
          waitlist={waitlist}
        />
        <GuestPromptButton
          label="Share"
          icon={shareIcon}
          className="kys-head-btn"
          copy={GUEST_PROMPTS.share}
          signInHref={signInHref}
          waitlist={waitlist}
        />
      </>
    ) : (
      <>
        <PlayerTip
          name="Save"
          help="Sign in first. Then the panel is kept as a patch of your own in My patches."
        >
          <Link href={signInHref} className="kys-head-btn">
            {saveIcon}
            Save
          </Link>
        </PlayerTip>
        <PlayerTip
          name="Share"
          help="Sign in first. Then a patch you save can be shared with a link."
        >
          <Link href={signInHref} className="kys-head-btn">
            {shareIcon}
            Share
          </Link>
        </PlayerTip>
      </>
    );

  return (
    <>
      <HeaderPop
        label="Save this patch"
        word="Save"
        icon={saveIcon}
        disabled={waiting}
        open={shown === 'save'}
        onOpen={opens('save')}
      >
        <p className="kys-head-pop-name">{patchName}</p>
        {shared ? (
          <SharedSave shared={shared} buttonClass={buttonClass} />
        ) : (
          <SoundActions
            {...sound}
            signedIn
            signInHref={signInHref}
            sharing={false}
            startOpen
            buttonClass={buttonClass}
          />
        )}
      </HeaderPop>
      <HeaderPop
        label="Share this patch"
        word="Share"
        icon={shareIcon}
        disabled={waiting}
        open={shown === 'share'}
        onOpen={opens('share')}
      >
        <p className="kys-head-pop-name">{patchName}</p>
        {shared ? (
          <SharedLink href={shared.href} buttonClass={buttonClass} />
        ) : sound.open ? (
          <SoundSharing
            sound={sound.open}
            libraryTags={sound.libraryTags}
            backHref={synthHref(sound.synthId)}
            onChanged={(d) => sound.onSaved(d, 'shared')}
            buttonClass={buttonClass}
          />
        ) : (
          <div className="flex flex-col items-start gap-3 text-sm text-(--kys-muted)">
            <p>
              A patch is shared from My patches. Save this one, then share it with a link or publish
              it on Explore.
            </p>
            <button type="button" className={buttonClass} onClick={() => setShown('save')}>
              Save it first
            </button>
          </div>
        )}
      </HeaderPop>
    </>
  );
}

/** Save, with a shared patch on the panel: the strip over the panel says whose it is and does the same. */
function SharedSave({
  shared,
  buttonClass,
}: {
  shared: NonNullable<PatchMenusProps['shared']>;
  buttonClass: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (shared.own)
    return (
      <p className="text-sm text-(--kys-muted)">
        This is the shared page of a patch of your own. Open it in My patches to change it.
      </p>
    );
  return (
    <div className="flex flex-col items-start gap-3 text-sm text-(--kys-muted)">
      <p>This patch is someone else’s. A copy, as the panel is now, is yours to change.</p>
      <button
        type="button"
        className={buttonClass}
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setError(null);
          void shared.onCopy().then((r) => {
            setBusy(false);
            if (!r.ok) setError(r.error);
          });
        }}
      >
        Save a copy
      </button>
      {error && (
        <p role="alert" className="text-(--kys-warn)">
          {error}
        </p>
      )}
    </div>
  );
}

/** Share, with a shared patch on the panel: its own address. */
function SharedLink({ href, buttonClass }: { href: string; buttonClass: string }) {
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
      setSaid({ ok: true, text: 'Link copied.' });
    } catch {
      setSaid({ ok: false, text: 'Copying was blocked. Copy it from the address bar.' });
    }
  };
  return (
    <div className="flex flex-col items-start gap-3 text-sm text-(--kys-muted)">
      <p>This patch is already shared. Anyone with its link can open it.</p>
      <button type="button" className={buttonClass} onClick={() => void copy()}>
        Copy link
      </button>
      {said && (
        <p
          role={said.ok ? 'status' : 'alert'}
          className={said.ok ? 'text-(--kys-good)' : 'text-(--kys-warn)'}
        >
          {said.text}
        </p>
      )}
    </div>
  );
}

export interface PlayerHeaderProps {
  /** The page's heading, read rather than seen: the name's button says it. */
  heading: string;
  /** The synth's name, opening the list of synths. */
  picker: ReactNode;
  /** Who made it, after the name; not where its versions stand there. */
  maker?: string | null;
  /** Its versions, where it is one of a family. */
  versions?: ReactNode;
  about: AboutMenuProps;
  /** Save and Share; none on a synth that is not modelled. */
  patch?: ReactNode;
  /** Ask the tutor, and whether it is open. No press, no button: on a synth that is not modelled. */
  onTutor?: () => void;
  tutorOpen?: boolean;
  tutorRef?: Ref<HTMLButtonElement>;
  site: ReactNode;
}

export function PlayerHeader({
  heading,
  picker,
  maker,
  versions,
  about,
  patch,
  onTutor,
  tutorOpen = false,
  tutorRef,
  site,
}: PlayerHeaderProps) {
  const fit = useHeadFit();
  return (
    <header ref={fit} className="kys-head">
      <Link href="/" className="kys-head-mark" aria-label={`${BRAND.name}, home`}>
        <KnobMark className="h-[30px] w-[30px]" />
      </Link>
      <h1 className="sr-only">{heading}</h1>
      {picker}
      {maker && (
        <span aria-hidden="true" className="kys-head-maker">
          {maker}
        </span>
      )}
      {versions}
      <AboutMenu {...about} />
      <div className="kys-head-end">
        {patch}
        {onTutor && (
          <PlayerTip
            name="Ask the tutor"
            help="Ask about this synth or the patch on it, or have the tutor design one."
          >
            <button
              ref={tutorRef}
              type="button"
              aria-pressed={tutorOpen}
              onClick={onTutor}
              className="kys-head-btn is-cap"
            >
              <MessageCircle size={18} strokeWidth={1.7} aria-hidden="true" />
              Ask the tutor
            </button>
          </PlayerTip>
        )}
        {site}
      </div>
    </header>
  );
}

/**
 * Keeps the row on one line whatever the synth is called: `data-tight` drops the maker's name, then closes the row
 * up, then leaves Save and Share their icons, whose words stay for a screen reader and a tooltip. Measured, since a family's versions take from nothing
 * to half the row.
 */
function useHeadFit(): (node: HTMLElement | null) => void {
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  return useCallback((row: HTMLElement | null) => {
    stop.current?.();
    stop.current = null;
    if (!row || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      delete row.dataset.tight;
      for (const step of ['maker', 'maker close', 'maker close icons']) {
        if (row.scrollWidth <= row.clientWidth + 1) return;
        row.dataset.tight = step;
      }
    };
    measure();
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    ro.observe(row);
    stop.current = () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);
}
