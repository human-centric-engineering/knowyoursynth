// @vitest-environment happy-dom

/**
 * `/privacy` (`f-front-door` t-64). Two kinds of check. Nothing of Sunrise's placeholder is left outside the
 * `[OWNER: …]` fields the f-launch review fills in. And the facts a reader relies on are stated: what the tutor sends
 * and to whom, what is public, and how to download and delete.
 *
 * @see components/app/legal/privacy-page.tsx
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import PrivacyRoute, { metadata as routeMetadata } from '@/app/(public)/privacy/page';
import PrivacyPolicyPage, { metadata } from '@/components/app/legal/privacy-page';

const OWNER = /\[OWNER: [^\]]+\]/g;

/** The page's text with the owner's unfilled fields taken out, so a check can't pass on a marker's wording. */
function pageText(): string {
  render(<PrivacyPolicyPage />);
  return (document.body.textContent ?? '').replace(OWNER, '').replace(/\s+/g, ' ');
}

function ownerFields(): string[] {
  return Array.from(document.querySelectorAll('mark'), (m) => m.textContent ?? '');
}

describe('privacy page', () => {
  it('is what the route file serves, metadata and all', () => {
    expect(PrivacyRoute).toBe(PrivacyPolicyPage);
    expect(routeMetadata).toBe(metadata);
    expect(metadata.title).toBe('Privacy Policy');
    expect(metadata.openGraph?.title).toBe('Privacy Policy - Sunrise');
  });

  it('renders its heading and sections', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeInTheDocument();
    for (const name of [
      'Who we are',
      'The short version',
      'What we keep, and why',
      'What is public',
      'The tutor',
      'Cookies, your browser and analytics',
      'Who else handles it',
      'How long we keep it',
      'Your rights',
      'Changes to this policy',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    // Removed at the owner's request (t-409): the download lists its own parts.
    expect(
      screen.queryByRole('heading', { name: 'Everything in your download' })
    ).not.toBeInTheDocument();
  });

  it('has nothing of the placeholder left outside the owner’s fields', () => {
    const text = pageText();
    expect(text).not.toMatch(/placeholder/i);
    expect(text.toLowerCase()).not.toContain('example.com');
    expect(text).not.toMatch(/Replace (this|with)/i);
    expect(text).not.toMatch(/January 19, 2026/);
  });

  it('marks the facts only the owner has', () => {
    render(<PrivacyPolicyPage />);
    const fields = ownerFields();
    expect(fields.every((f) => /^\[OWNER: .+\]$/.test(f))).toBe(true);
    const all = fields.join(' ');
    for (const fact of [
      'legal entity',
      'minimum age',
      'privacy contact email',
      'hosting region',
      "the tutor's AI provider",
    ]) {
      expect(all).toContain(fact);
    }
  });
});

describe('what a reader relies on', () => {
  it('says what the tutor sends, and that it does not send who you are', () => {
    const text = pageText();
    expect(text).toMatch(/your message, the synth you are on, the panel as you have it/);
    expect(text).toMatch(/We do not send your name, your email address or your username/);
  });

  it('names Brave for the tutor’s web searches, and sends them from the server', () => {
    expect(pageText()).toMatch(
      /sent to Brave's Search API, from our server rather than your browser/
    );
  });

  it('names Google Analytics, that it waits for consent, its cookies, and what it is not sent', () => {
    const text = pageText();
    expect(text).toMatch(/If you accept optional cookies, we use Google Analytics/);
    expect(text).toMatch(/Until you accept, nothing of it loads and nothing is sent/);
    expect(text).toMatch(
      /also told when you sign up, log in .* open a tab in Settings, .* or email choices/
    );
    expect(text).toMatch(/_ga and one starting _ga_/);
    expect(text).toMatch(/We do not send it your name, your email address, your username/);
    render(<PrivacyPolicyPage />);
    expect(ownerFields().join(' ')).not.toMatch(/analytics/i);
  });

  it('names Resend for email', () => {
    expect(pageText()).toMatch(/Resend sends account emails/);
  });

  it('says anything public is under the username, never the account name or email', () => {
    expect(pageText()).toMatch(/never under your account name or email address/);
  });

  it('says link shares are unlisted and hidden from search engines, and a profile is born private', () => {
    const text = pageText();
    expect(text).toMatch(/It is not listed anywhere and is hidden from search engines/);
    expect(text).toMatch(/Your profile page is private until you switch it on/);
  });

  it('names the browser storage and the cookie choice', () => {
    const text = pageText();
    expect(text).toMatch(/A cookie keeps you signed in/);
    expect(text).toMatch(/each synth's panel as you left it/);
  });

  it('links the download and says where delete is, and what deletion leaves', () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByRole('link', { name: 'download your data' })).toHaveAttribute(
      'href',
      '/api/v1/users/me/export'
    );
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toMatch(/deletes your account and what is in it, published patches included/);
    expect(text).toMatch(/kept but no longer say who they came from/);
    // The page doesn't list the download's parts (t-409), so it says the download lists its own gaps.
    expect(text).toMatch(/The download lists what it leaves out, and why/);
  });
});
