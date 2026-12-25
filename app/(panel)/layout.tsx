import type { Metadata, Viewport } from 'next';

import '@fontsource/archivo-narrow/latin-500.css';
import '@fontsource/archivo-narrow/latin-700.css';
import '@fontsource/barlow-semi-condensed/latin-500.css';

import { SiteFooter } from '@/components/app/shell/site-footer';
import { SiteHeader } from '@/components/app/shell/site-header';
import { MaintenanceWrapper } from '@/components/maintenance-wrapper';
import { BRAND } from '@/lib/brand';

/**
 * The synth page's own frame.
 *
 * A route group of its own because a synth panel is a full-window instrument,
 * not a page in the site's centred column: `(public)` and `(protected)` wrap
 * their pages in `container mx-auto`, and a nested layout cannot escape its
 * parent. The header and footer are the site's (`components/app/shell/`).
 *
 * Public, like `(public)`: anyone can open a synth without an account (plan §4),
 * so nothing here is in `protected-routes.ts`. Maintenance mode still applies.
 *
 * The faces come from `components/app/shell/type.ts`, on every page. The two imported here are the ones only a faceplate
 * prints. Latin subset only: every label and name on the panels is Latin-1.
 */

export const metadata: Metadata = {
  title: {
    template: `%s - ${BRAND.name}`,
    default: BRAND.name,
  },
  description: BRAND.description,
};

/** To the edges of a phone's screen. The frame keeps clear of the notch and the home bar itself (`site.css`). */
export const viewport: Viewport = { viewportFit: 'cover' };

export default function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <MaintenanceWrapper>
      <div className="kys-frame kys-panel-frame bg-background text-foreground flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
      </div>
    </MaintenanceWrapper>
  );
}
