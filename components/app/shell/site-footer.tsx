'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import '@/components/app/marketing/faces';
import { defaultNavLabelKey } from '@/components/layouts/default-nav-label';
import { footerLegalItems } from '@/lib/app/public-nav';
import { BRAND } from '@/lib/brand';
import { useConsent } from '@/lib/consent';
import { resolveFooterCopyright } from '@/lib/footer/copyright';
import { DEFAULT_FOOTER_LEGAL } from '@/lib/public-nav/types';

/**
 * The marketing pages' footer (`f-ui-tweaks` t-410), in place of Sunrise's `PublicFooter` in the `(public)` layout
 * (CUSTOMIZATION.md, "When a surface needs a different frame"; divergence row 20).
 *
 * The name and the not-affiliated notice (`lib/app/footer.ts`) on the left, the language switch under them, then the
 * links in labelled columns. **Cookie Preferences** stays in the legal column: a fork that supplies its own footer has
 * to render a real one. Under it all, centred, the studio credit.
 */

const STUDIO = { name: 'HCE Studio', href: 'https://hce.studio' };

const legalLinks = footerLegalItems ?? DEFAULT_FOOTER_LEGAL;
const isDefaultLegal = footerLegalItems == null;

const columns: { id: string; title: string; links: { href: string; label: string }[] }[] = [
  {
    id: 'footer-app',
    title: 'Play and learn',
    links: [
      { href: '/synths', label: 'Synths' },
      { href: '/sound-design-intro', label: 'Sound Design Intro' },
      { href: '/patterns', label: 'Patterns' },
      { href: '/explore', label: 'Explore' },
      { href: '/bank', label: 'Databank' },
    ],
  },
  {
    id: 'footer-site',
    title: BRAND.name,
    links: [
      { href: '/', label: 'Home' },
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
    ],
  },
];

const linkClass = 'text-(--kys-muted) transition-colors hover:text-(--kys-text)';

function Column({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="kys-label text-(--kys-faint)">
        {title}
      </h2>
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
  const legalLabel = (href: string, label: string): string => {
    const key = isDefaultLegal ? defaultNavLabelKey(href) : null;
    return key ? t(`nav.${key}`) : label;
  };

  return (
    <footer className="kys-frame border-t border-(--kys-line) bg-(--kys-surface) text-(--kys-text)">
      <div className="mx-auto w-full max-w-[960px] px-4 pt-12 pb-8 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="kys-wordmark text-[15px]">{BRAND.name}</p>
            {notice && (
              <p className="mt-3 max-w-[22rem] text-[13px] leading-relaxed text-(--kys-muted)">
                {notice}
              </p>
            )}
            {/* The switch centres itself in its box, so the box hugs it to keep it on the left. */}
            {languageSwitch && <div className="mt-5 w-fit">{languageSwitch}</div>}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-3">
            {columns.map((column) => (
              <Column key={column.id} id={column.id} title={column.title}>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </Column>
            ))}
            <Column id="footer-legal" title="Legal">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {legalLabel(link.href, link.label)}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={openPreferences} className={linkClass}>
                  {t('footer.cookiePreferences')}
                </button>
              </li>
            </Column>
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
