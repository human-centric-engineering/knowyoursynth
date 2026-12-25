/**
 * Settings Page
 *
 * Know Your Synth's own settings (the look, the panel, MIDI, the synth
 * profile and lists: `components/app/account/`), then Sunrise's account
 * settings, with tabbed navigation for:
 * - Profile: Edit profile information
 * - Security: Change password
 * - Notifications: Email preferences
 * - Account: Account info, interface language and deletion
 *
 * URL-persistent tabs: Each tab has its own URL (/settings?tab=security)
 * for shareable links and browser history support.
 *
 * Phase 3.2: User Management
 */

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getServerSession } from '@/lib/auth/utils';
import { clearInvalidSession } from '@/lib/auth/clear-session';
import { prisma } from '@/lib/db/client';
import { parseUserPreferences } from '@/lib/validations/user';
import { SettingsTabs } from '@/components/settings/settings-tabs';
import { getInitials } from '@/lib/utils/initials';
import { AccountSections } from '@/components/account/account-sections';
import { SettingsFrame } from '@/components/app/account/settings-parts';
import {
  AccountPart,
  PlayerSettingsParts,
  PrivacyPart,
} from '@/components/app/account/settings-sections';
import { localeOptions } from '@/lib/i18n/locale-options';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('account.settings.meta');
  return { title: t('title'), description: t('description') };
}

export default async function SettingsPage() {
  const session = await getServerSession();

  if (!session) {
    clearInvalidSession('/settings');
  }

  // Fetch full user data with preferences and accounts
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      role: true,
      createdAt: true,
      bio: true,
      phone: true,
      timezone: true,
      locale: true,
      location: true,
      preferences: true,
      accounts: {
        select: {
          providerId: true,
          password: true,
        },
      },
    },
  });

  if (!user) {
    clearInvalidSession('/settings');
  }

  // Parse preferences from JSON
  const preferences = parseUserPreferences(user.preferences);

  // Check if user has a password account
  const hasPasswordAccount = user.accounts.some((account) => account.password !== null);

  // Get OAuth provider names (excluding credential provider)
  const oauthProviders = user.accounts
    .filter((account) => account.providerId !== 'credential' && account.password === null)
    .map((account) => formatProviderName(account.providerId));

  // Get user initials for avatar fallback
  const initials = getInitials(user.name);

  const t = await getTranslations('account.settings');

  return (
    // FORK: our frame, and our own settings before and after Sunrise's tabs (`f-account-look` t-472).
    <SettingsFrame title={t('title')} lead={t('description')}>
      <PlayerSettingsParts userId={user.id} />

      {/* The app's registered sections (#595): the synth profile and the synths owned and wanted. */}
      <AccountSections surface="settings" userId={user.id} />

      {/* Settings Tabs with URL persistence */}
      <AccountPart>
        <SettingsTabs
          user={{
            name: user.name,
            email: user.email,
            bio: user.bio,
            phone: user.phone,
            timezone: user.timezone,
            location: user.location,
            image: user.image,
            emailVerified: user.emailVerified,
            role: user.role,
            createdAt: user.createdAt,
          }}
          preferences={preferences}
          hasPasswordAccount={hasPasswordAccount}
          oauthProviders={oauthProviders}
          initials={initials}
          language={{ locale: user.locale, options: localeOptions() }}
        />
      </AccountPart>

      <PrivacyPart />
    </SettingsFrame>
  );
}

/**
 * Format OAuth provider ID to human-readable name
 */
function formatProviderName(providerId: string): string {
  const providerNames: Record<string, string> = {
    google: 'Google',
    github: 'GitHub',
    facebook: 'Facebook',
    twitter: 'Twitter',
    apple: 'Apple',
    microsoft: 'Microsoft',
    discord: 'Discord',
    linkedin: 'LinkedIn',
  };

  return providerNames[providerId.toLowerCase()] || providerId;
}
