import { Choices } from '@/components/app/ui/choices';

/** Explore's two lists (`f-step-sequencer` t-83): published sounds, and published patterns. */
export function ExploreTabs({ current }: { current: 'sounds' | 'patterns' }) {
  return (
    <Choices
      label="Explore"
      lamp="guide"
      options={[
        { value: 'sounds', label: 'Patches', href: '/explore' },
        { value: 'patterns', label: 'Patterns', href: '/explore/patterns' },
      ]}
      value={current}
    />
  );
}
