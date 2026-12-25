'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BrandMark } from '@/components/brand/brand-mark';
import { HeaderActions } from '@/components/layouts/header-actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { protectedNavItems } from '@/lib/app/protected-nav';
import { publicNavItems } from '@/lib/app/public-nav';
import { AUTH_LANDING_ROUTE } from '@/lib/auth-landing/route';
import { useSession } from '@/lib/auth/client';
import { DEFAULT_PUBLIC_NAV, type PublicNavItem } from '@/lib/public-nav/types';

import { LessMovementMark } from '@/components/app/ui/less-movement-mark';
import '@/components/app/shell/site.css';

/**
 * The site's header (`f-site-look` t-466), in place of Sunrise's `AppHeader` in the `(public)`, `(panel)` and
 * `(protected)` layouts (divergence rows 20 and 29), so every page but the framed player and `/admin` has the same one.
 *
 * The mark leads home, then the menu (`publicNavItems`). On the right **My synths** for someone signed in, then
 * Sunrise's own theme switch and account button, whose menu has the profile, the settings and the admin link. Under
 * 768 px the links fold into a menu button at the end of the row, with My synths among them.
 */

const links = publicNavItems ?? DEFAULT_PUBLIC_NAV;
/** Where someone signed in lands, called what the signed-in menu calls it. */
const landing = protectedNavItems?.find((item) => item.href === AUTH_LANDING_ROUTE);

const isOpen = (item: Pick<PublicNavItem, 'href' | 'exact'>, pathname: string): boolean =>
  pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`));

export function SiteHeader() {
  const pathname = usePathname();
  const t = useTranslations('layout.nav');
  const { data: session } = useSession();
  const own = session ? landing : undefined;
  const current = (item: Pick<PublicNavItem, 'href' | 'exact'>) =>
    isOpen(item, pathname) ? 'page' : undefined;

  return (
    <header className="kys-site-header">
      <LessMovementMark />
      <Link href="/" className="kys-site-home">
        <BrandMark />
      </Link>

      <nav aria-label="Main" className="kys-site-links">
        {links.map((item) => (
          <Link key={item.href} href={item.href} aria-current={current(item)}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="kys-site-actions">
        {own && (
          <Button asChild variant="secondary" className="kys-site-own">
            <Link href={own.href} aria-current={current(own)}>
              {own.label}
            </Link>
          </Button>
        )}
        <HeaderActions />
        <nav aria-label="Main" className="kys-site-menu">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">{t('openMenu')}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {links.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} aria-current={current(item)}>
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              {own && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={own.href} aria-current={current(own)}>
                      {own.label}
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  );
}
