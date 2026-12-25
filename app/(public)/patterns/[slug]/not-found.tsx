import { NothingHere } from '@/components/app/shell/nothing-here';

/**
 * Every miss on a shared pattern's address (`f-step-sequencer` t-83): made private, unlisted, deleted, never shared, or
 * mistyped. One message for all of them, so the page says nothing about which.
 */
export default function PatternAddressNotFound() {
  return (
    <NothingHere
      title="This pattern isn’t shared any more"
      href="/explore/patterns"
      action="Explore published patterns"
    >
      Whoever made it may have stopped sharing it, or the link may be mistyped.
    </NothingHere>
  );
}
