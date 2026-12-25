import { NothingHere } from '@/components/app/shell/nothing-here';

/**
 * Every miss on a shared pattern's address on a synth (`f-step-sequencer` t-83): made private, unlisted, deleted, never
 * shared, mistyped, or on a synth the catalogue does not serve. One message for all of them.
 */
export default function SharedPatternNotFound() {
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
