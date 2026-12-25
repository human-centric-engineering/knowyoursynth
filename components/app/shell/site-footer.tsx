'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import { channelsWithUrl, socialChannels } from '@/components/app/marketing/social';
import { FooterAttribution } from '@/components/layouts/footer-attribution';
import { defaultNavLabelKey } from '@/components/layouts/default-nav-label';
import { footerLegalItems, footerNavItems } from '@/lib/app/public-nav';
import { BRAND } from '@/lib/brand';
import { useConsent } from '@/lib/consent';
import { resolveFooterCopyright } from '@/lib/footer/copyright';
import { DEFAULT_FOOTER_LEGAL, DEFAULT_FOOTER_NAV } from '@/lib/public-nav/types';

import '@/components/app/shell/site.css';

/**
 * The site's footer (`f-ui-tweaks` t-410, redrawn in `f-site-look` t-466), in place of Sunrise's own in the `(public)`,
 * `(panel)` and `(protected)` layouts (CUSTOMIZATION.md, "When a surface needs a different frame"; divergence rows 20
 * and 29).
 *
 * The not-affiliated notice (`lib/app/footer.ts`) on the left, and on the right the pages the menu leaves out with the
 * legal ones. **Cookie Preferences** stays among them: a fork that supplies its own footer has to render a real one.
 * Then the language switch and **Follow along**, the social channels that have a URL (`f-prelaunch-site` t-398), each
 * left out when there is nothing in it. Under it all, centred, the studio credit.
 */

const STUDIO = { name: 'HCE Studio', href: 'https://hce.studio' };

// The seams' lists, as `PublicFooter` reads them: an override replaces the default, and only the platform's own
// labels are translated.
const siteLinks = footerNavItems ?? DEFAULT_FOOTER_NAV;
const isDefaultSite = footerNavItems == null;
const legalLinks = footerLegalItems ?? DEFAULT_FOOTER_LEGAL;
const isDefaultLegal = footerLegalItems == null;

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
    <footer className="kys-site-footer">
      <div className="kys-site-footer-row">
        {notice && <FooterAttribution line={notice} />}
        <nav aria-label="Footer" className="kys-site-footer-links">
          {siteLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {labelFor(link.href, link.label, isDefaultSite)}
            </Link>
          ))}
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {labelFor(link.href, link.label, isDefaultLegal)}
            </Link>
          ))}
          <button type="button" onClick={openPreferences}>
            {t('footer.cookiePreferences')}
          </button>
        </nav>
      </div>

      {(languageSwitch || channels.length > 0) && (
        <div className="kys-site-footer-row">
          {languageSwitch && <div>{languageSwitch}</div>}
          {channels.length > 0 && (
            <nav aria-labelledby="footer-follow" className="kys-site-footer-links">
              <span id="footer-follow">Follow along</span>
              {channels.map(({ channel, url }) => (
                <a key={channel} href={url} rel="me noopener">
                  {channel}
                </a>
              ))}
            </nav>
          )}
        </div>
      )}

      <p className="text-center">
        Made by{' '}
        <a
          href={STUDIO.href}
          className="font-semibold text-(--kys-text) no-underline underline-offset-4 hover:underline focus-visible:underline"
        >
          {STUDIO.name}
        </a>
      </p>
    </footer>
  );
}
