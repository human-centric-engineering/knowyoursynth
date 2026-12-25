/**
 * App public marketing nav overrides.
 *
 * **Fork-owned scaffold** — Sunrise ships every list `null` (= use the platform
 * default) and does NOT change this file after release, so your edits here merge
 * cleanly on upgrade (the stable contract is this file's exports, not their
 * values). Treat it like the landing page: a starting point you're expected to
 * modify.
 *
 * Forks OWN these lists, so the model is *replacement*, not append: set a list
 * to a non-null `PublicNavItem[]` and it **replaces** the platform default
 * wholesale (remove/rename/reorder freely). Leave it `null` to keep the default.
 *
 * Auto-wired: `components/layouts/public-nav.tsx` reads `publicNavItems`;
 * `public-footer.tsx` reads `footerNavItems` and `footerLegalItems`. The
 * `next/link` / active-state glue stays in those platform components.
 * (Know Your Synth: its layouts render `components/app/shell/site-header.tsx`
 * and `site-footer.tsx` instead, which read these lists the same way.)
 *
 * Not overridable: the footer's **Cookie Preferences** control is always
 * rendered by the platform regardless of `footerLegalItems` — this seam governs
 * *links*, not the consent control (a legal requirement in many jurisdictions).
 *
 * Boundary-clean: type-only import, so this stays within the `lib/app/**`
 * framework-agnostic boundary.
 *
 * Full guide: CUSTOMIZATION.md §4 · lib/public-nav/types.ts
 */
import { Compass, GraduationCap, LibraryBig, Piano } from 'lucide-react';

import type { PublicNavItem } from '@/lib/public-nav/types';

/** Header nav. `null` = platform default; a non-null array replaces it. */
// Know Your Synth: the four places in the menu (owner, 2026-12-24, `f-site-look` t-466). Learn leads to Sound Design
// Intro, which keeps that name on its page. The mark beside the menu leads home, and the footer has the other pages.
export const publicNavItems: PublicNavItem[] | null = [
  { href: '/synths', label: 'Synths', icon: Piano },
  { href: '/sound-design-intro', label: 'Learn', icon: GraduationCap },
  { href: '/bank', label: 'Databank', icon: LibraryBig },
  { href: '/explore', label: 'Explore', icon: Compass },
];

/** Footer link cluster. `null` = platform default; a non-null array replaces it. */
// Know Your Synth: the pages the menu leaves out. Not Home, which the mark on every page leads to.
export const footerNavItems: PublicNavItem[] | null = [
  { href: '/pricing', label: 'Pricing' },
  { href: '/apps', label: 'Apps' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

/** Footer legal cluster. `null` = platform default; a non-null array replaces it.
 * The Cookie Preferences control renders regardless. */
export const footerLegalItems: PublicNavItem[] | null = null;
