'use client';

import { useEffect } from 'react';

import { useAppEvents } from '@/components/app/analytics/use-app-events';

/** Counts a Coming Soon synth's teaser as opened and seen. Draws nothing: the teaser is a server component. */
export function ComingSoonEvents({ synth }: { synth: string }) {
  const { send } = useAppEvents();
  useEffect(() => {
    send('synth_opened', { synth, state: 'coming_soon' });
    send('coming_soon_viewed', { synth });
  }, [send, synth]);
  return null;
}
