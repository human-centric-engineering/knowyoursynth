/**
 * Behringer MS-5 signal routing: the kit it shares with the Roland SH-5 (`routing/sh5-routing.ts`), in the MS-5 spec's
 * connection ids.
 */
import { sh5Routing } from '@/lib/app/synths/routing/sh5-routing';

export const routing = sh5Routing('ms5');
