'use client';

import { useEffect, useRef } from 'react';

import { getGA4Config } from '@/lib/analytics/config';
import { useHasOptionalConsent } from '@/lib/consent';

/** Expire Google Analytics' own cookies, which it sets on the widest domain it can. */
function expireCookies(): void {
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  const labels = window.location.hostname.split('.');
  const domains = labels.map((_, i) => `; domain=${labels.slice(i).join('.')}`);
  for (const name of names)
    for (const domain of ['', ...domains])
      document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
}

/**
 * Turns Google Analytics off when a visitor withdraws consent, and on again if they give it back.
 *
 * Sunrise's provider stops sending then, but Google's script stays in the page and sends events by itself (a visit's
 * length, a scroll). `ga-disable-<id>` is Google's own switch for that. The cookies go only when consent goes, not
 * whenever there is none: consent reads as absent for a moment as every page loads.
 *
 * It is mounted inside `AnalyticsProvider`, whose effect runs after this one, so the switch is set before Sunrise resets
 * the client and cleared before it starts it.
 */
export function AnalyticsConsentSwitch(): null {
  const allowed = useHasOptionalConsent();
  const wasAllowed = useRef(allowed);

  useEffect(() => {
    const id = getGA4Config()?.measurementId;
    if (id) {
      Object.assign(window, { [`ga-disable-${id}`]: !allowed });
      if (wasAllowed.current && !allowed) expireCookies();
    }
    wasAllowed.current = allowed;
  }, [allowed]);

  return null;
}
