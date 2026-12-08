'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

// Only the faces the footer uses, so a page that is not a marketing page doesn't load the synth stylesheet.
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-600.css';
import '@fontsource/michroma/latin-400.css';
import '@/components/app/shell/panel-frame.css';
import { channelsWithUrl, socialChannels } from '@/components/app/marketing/social';
import { FooterAttribution } from '@/components/layouts/footer-attribution';
import { defaultNavLabelKey } from '@/components/layouts/default-nav-label';
import { footerLegalItems, footerNavItems } from '@/lib/app/public-nav';
import { BRAND } from '@/lib/brand';
import { useConsent } from '@/lib/consent';
import { resolveFooterCopyright } from '@/lib/footer/copyright';
import { DEFAULT_FOOTER_LEGAL, DEFAULT_FOOTER_NAV } from '@/lib/public-nav/types';

/**
 * The marketing pages' footer (`f-ui-tweaks` t-410), in place of Sunrise's `PublicFooter` in the `(public)` layout
 * (CUSTOMIZATION.md, "When a surface needs a different frame"; divergence row 20).
 *
 * The name and the not-affiliated notice (`lib/app/footer.ts`) on the left, the language switch under them, then the
 * links in labelled columns. **Cookie Preferences** stays in the legal column: a fork that supplies its own footer has
 * to render a real one. Then **Follow along**, the social channels that have a URL (`f-prelaunch-site` t-398), left out
 * when none has. Under it all, centred, the studio credit.
 */

const STUDIO = { name: 'HCE Studio', href: 'https://hce.studio' };

// The seams' lists, as `PublicFooter` reads them: an override replaces the default, and only the platform's own
// labels are translated.
const siteLinks = footerNavItems ?? DEFAULT_FOOTER_NAV;
const isDefaultSite = footerNavItems == null;
const legalLinks = footerLegalItems ?? DEFAULT_FOOTER_LEGAL;
const isDefaultLegal = footerLegalItems == null;

/** The app's own pages. The app's pages are in English, so these are too. */
const appLinks = [
  { href: '/synths', label: 'Synths' },
  { href: '/sound-design-intro', label: 'Sound Design Intro' },
  { href: '/patterns', label: 'Patterns' },
  { href: '/explore', label: 'Explore' },
  { href: '/bank', label: 'Databank' },
];

const linkClass = 'text-(--kys-muted) transition-colors hover:text-(--kys-text)';

function Column({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <nav aria-labelledby={id}>
      {/* A label, not a heading, so the page's outline ends with its own sections. The faceplate-legend style of
          `.kys-label` (synth.css), set here so the footer doesn't load that sheet. */}
      <p
        id={id}
        className="font-['Barlow_Semi_Condensed',Arial,sans-serif] text-[12px] font-semibold tracking-[0.09em] text-(--kys-faint) uppercase"
      >
        {title}
      </p>
      <ul className="mt-3 space-y-2 text-[14px]">{children}</ul>
    </nav>
  );
}

interface SiteFooterProps {
  /** The visitor's language switch, built by the public layout. Omitted, nothing renders. */
  languageSwitch?: ReactNode;
}

export function SiteFooter({ languageSwitch }: SiteFooterProps = {}) {
  const t = useTranslations('layout');
  const { openPreferences } = useConsent();
  const notice = resolveFooterCopyright(new Date().getFullYear(), BRAND.legalName);
  const channels = channelsWithUrl(socialChannels);
  const labelFor = (href: string, label: string, isDefault: boolean): string => {
    const key = isDefault ? defaultNavLabelKey(href) : null;
    return key ? t(`nav.${key}`) : label;
  };

  return (
    <footer className="kys-frame border-t border-(--kys-line) bg-(--kys-surface) text-(--kys-text)">
      <div className="mx-auto w-full max-w-[960px] px-4 pt-12 pb-8 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="kys-wordmark text-[15px]">{BRAND.name}</p>
            {notice && (
              <FooterAttribution
                line={notice}
                className="mt-3 max-w-[22rem] text-[13px] leading-relaxed text-(--kys-muted)"
              />
            )}
            {/* The switch centres itself in its box, so the box hugs it to keep it on the left. */}
            {languageSwitch && <div className="mt-5 w-fit">{languageSwitch}</div>}
          </div>

          <div
            className={`grid grid-cols-2 gap-10 md:col-span-3 ${channels.length > 0 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}
          >
            <Column id="footer-app" title="Play and learn">
              {appLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </Column>
            <Column id="footer-site" title={BRAND.name}>
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {labelFor(link.href, link.label, isDefaultSite)}
                  </Link>
                </li>
              ))}
            </Column>
            <Column id="footer-legal" title="Legal">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {labelFor(link.href, link.label, isDefaultLegal)}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={openPreferences} className={linkClass}>
                  {t('footer.cookiePreferences')}
                </button>
              </li>
            </Column>
            {channels.length > 0 && (
              <Column id="footer-follow" title="Follow along">
                {channels.map(({ channel, url }) => (
                  <li key={channel}>
                    <a href={url} className={linkClass} rel="me noopener">
                      {channel}
                    </a>
                  </li>
                ))}
              </Column>
            )}
          </div>
        </div>

        <p className="mt-12 border-t border-(--kys-line) pt-6 text-center text-[13px] text-(--kys-muted)">
          Made by{' '}
          <a
            href={STUDIO.href}
            className="font-semibold text-(--kys-text) no-underline underline-offset-4 hover:underline focus-visible:underline"
          >
            {STUDIO.name}
          </a>
        </p>
      </div>
    </footer>
  );
}
