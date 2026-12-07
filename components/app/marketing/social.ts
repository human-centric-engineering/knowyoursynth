/**
 * The social channels the site points to (`f-prelaunch-site` t-398, `.context/app/planning/site-copy.md` §10, §11, §16).
 * One list, read by the footer, Contact and About.
 *
 * A channel with no URL is not shown anywhere, so the site can go up before every account exists: give a channel its
 * URL here when the account is ready. Channels are named in text, never with a platform's logo (§16).
 */

export interface SocialChannel {
  /** The channel's name as the site shows it. */
  channel: string;
  /** The account's address, or `null` until the account exists. */
  url: string | null;
}

export const socialChannels: readonly SocialChannel[] = [
  { channel: 'Instagram', url: null },
  { channel: 'YouTube', url: null },
  { channel: 'Bluesky', url: null },
];

/** The channels that have a URL, in list order: the only ones the site shows. */
export function channelsWithUrl(
  channels: readonly SocialChannel[]
): { channel: string; url: string }[] {
  return channels.flatMap(({ channel, url }) => (url ? [{ channel, url }] : []));
}
