import { NothingHere } from '@/components/app/shell/nothing-here';

/**
 * Every miss on a shared sound's address (`f-sharing` h2): made private, deleted, never shared, or mistyped. One
 * message for all of them, so the page says nothing about which.
 */
export default function SharedSoundNotFound() {
  return (
    <NothingHere
      title="This patch isn’t shared any more"
      href="/explore"
      action="Explore published patches"
    >
      Whoever made it may have stopped sharing it, or the link may be mistyped.
    </NothingHere>
  );
}
