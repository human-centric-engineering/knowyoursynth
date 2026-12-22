'use client';

import { joinedFrom } from '@/components/app/analytics/events';
import { useAppEvents } from '@/components/app/analytics/use-app-events';
import { WaitlistForm, type WaitlistFormProps } from '@/components/waitlist/waitlist-form';

/**
 * Sunrise's waitlist form, counting a join with the page it was made from (`f-prelaunch-site` t-399). A client component
 * because `<TryMeWaitlist>`, which renders it, is a server one and cannot hand the form a function. Nothing typed in the
 * form reaches the event.
 */
export function CountedWaitlistForm(props: Omit<WaitlistFormProps, 'onJoined'>) {
  const { send } = useAppEvents();
  return (
    <WaitlistForm
      {...props}
      onJoined={() => send('waitlist_joined', joinedFrom(window.location.pathname))}
    />
  );
}
