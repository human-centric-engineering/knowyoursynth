/**
 * The per-IP cap on `/synths/[id]/panel.png` (`f-try-me` t-417): 120 a minute.
 *
 * The route sits outside `/api/v1`, and the proxy's matcher skips any path ending `.png`, so no section limiter in the
 * policy table ever sees it: the cap is in the handler. Every request counts, a 304 included, since each reads the
 * session and the catalogue before it knows the answer. A guest clicking through a synth's patch rack asks for a
 * picture a click, which stays well under it; a script asking for every sound in a loop does not.
 */
import { createRateLimiter } from '@/lib/security/rate-limit';

export const panelPictureLimiter = createRateLimiter({
  interval: 60 * 1000,
  maxRequests: 120,
});

/** The limiter's key for a client IP. */
export const panelPictureLimitKey = (ip: string): string => `panel-picture:${ip}`;
