/**
 * The app's own analytics events (`f-prelaunch-site` t-399, `.context/app/analytics.md`): what the preview wants to know,
 * which is what people open and play and what leads them to join the waitlist.
 *
 * Every property is a synth's id, a library patch's slug or one of the fixed words below. Nothing here may carry
 * anything a person typed or anything that names them: no address, name, username, patch of their own or share link.
 * The types are closed (no index signature) so a new property has to be added here, where that rule is read.
 */
export interface AppEvents {
  /** A synth's page opened: the panel, or the teaser of one that is Coming Soon. */
  synth_opened: { synth: string; state: 'live' | 'coming_soon' };
  /** A library patch put on the panel by choosing it, on the page or from a link. Never one of someone's own. */
  patch_loaded: { synth: string; patch: string };
  /** The first note played since the site was loaded. */
  first_note_played: { synth: string };
  /** A Coming Soon synth's teaser seen. */
  coming_soon_viewed: { synth: string };
  /** The waitlist form accepted a join. `synth` when the form was on a synth's page. */
  waitlist_joined: { joined_from: JoinedFrom; synth?: string };
}

export type AppEventName = keyof AppEvents;

/** The pages that carry the waitlist form, as `waitlist_joined` names them. */
export type JoinedFrom = 'home' | 'pricing' | 'apps' | 'synth' | 'other';

const PAGES: Readonly<Record<string, JoinedFrom>> = {
  '/': 'home',
  '/pricing': 'pricing',
  '/apps': 'apps',
};

/**
 * Where a join came from, by the page's path. A word and a synth's id, never the path itself: a shared patch's page has
 * its share code in it.
 */
export function joinedFrom(pathname: string): AppEvents['waitlist_joined'] {
  const synth = /^\/synths\/([a-z0-9-]+)(?:\/|$)/.exec(pathname)?.[1];
  // `/synths/about/<instrument>` is a databank instrument's page, not a synth's
  if (synth && synth !== 'about') return { joined_from: 'synth', synth };
  return { joined_from: PAGES[pathname] ?? 'other' };
}
