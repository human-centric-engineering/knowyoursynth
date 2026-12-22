'use client';

import { useCallback, useEffect, useRef } from 'react';

import type { AppEventName, AppEvents } from '@/components/app/analytics/events';
import { useAnalytics } from '@/lib/analytics';

/** Send one event, with the properties it declares. */
type Send<Result> = <K extends AppEventName>(name: K, properties: AppEvents[K]) => Result;

export interface AppEventSenders {
  send: Send<void>;
  sendNow: Send<boolean>;
}

/**
 * Sends the app's events (`events.ts`) through Sunrise's analytics client, which sends nothing without consent.
 *
 * - **`send` waits until it can.** The client is not ready as a page opens: the visitor may not have answered the cookie
 *   banner, and Google's script loads after the page. The latest event of each name is kept until it is, so the synth
 *   someone is looking at when they accept is counted, as Sunrise counts that page's view. What waits is held in memory
 *   by this component alone: leaving the page, or never accepting, drops it.
 * - **It also lets the page's effects finish first.** Google Analytics puts the page's address and title on every event,
 *   and Sunrise's page tracker, which reduces both, runs after a new page's own effects. Sent at once, an event from a
 *   page just opened would carry the last page's address, or a shared patch's title.
 * - **`sendNow`** keeps nothing and says whether it sent, for something that happens well after the page has opened.
 *
 * Both keep their identity for the component's life, so a handler can call them without changing.
 */
export function useAppEvents(): AppEventSenders {
  const { track, isReady } = useAnalytics();
  const client = useRef({ track, isReady: false });
  const waiting = useRef(new Map<AppEventName, AppEvents[AppEventName]>());

  const sendNow = useCallback(<K extends AppEventName>(name: K, properties: AppEvents[K]) => {
    if (!client.current.isReady) return false;
    // The provider logs its own failures, and an event lost is not the visitor's concern.
    client.current.track(name, { ...properties }).catch(() => undefined);
    return true;
  }, []);

  const flush = useCallback(() => {
    if (!client.current.isReady) return;
    const events = [...waiting.current];
    waiting.current.clear();
    for (const [name, properties] of events) sendNow(name, properties);
  }, [sendNow]);

  const send = useCallback(
    <K extends AppEventName>(name: K, properties: AppEvents[K]) => {
      waiting.current.set(name, properties);
      setTimeout(flush, 0);
    },
    [flush]
  );

  useEffect(() => {
    client.current = { track, isReady };
    if (isReady && waiting.current.size > 0) setTimeout(flush, 0);
  }, [track, isReady, flush]);

  // Left before it was sent or allowed: nothing of this page is sent later.
  useEffect(() => {
    const events = waiting.current;
    return () => events.clear();
  }, []);

  return { send, sendNow };
}
