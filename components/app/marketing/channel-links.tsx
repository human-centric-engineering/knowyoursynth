import { Fragment } from 'react';

/**
 * Social channels as a run of text links: "Instagram, YouTube and Bluesky" (`.context/app/planning/site-copy.md` §10).
 * Pass only channels with a URL (`channelsWithUrl`); with none, it renders nothing.
 */
export function ChannelLinks({
  channels,
  className,
}: {
  channels: readonly { channel: string; url: string }[];
  className?: string;
}) {
  return channels.map(({ channel, url }, i) => (
    <Fragment key={channel}>
      {i > 0 && (i === channels.length - 1 ? ' and ' : ', ')}
      <a href={url} className={className} rel="me noopener">
        {channel}
      </a>
    </Fragment>
  ));
}
