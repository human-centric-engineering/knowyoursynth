/**
 * What a script that makes things does when it is stopped (`f-tutor-guide` t-443). Apart from `scripts/smoke/tutor.ts` so
 * it is tested.
 */
import { logger } from '@/lib/logging';

/**
 * Runs `cleanUp` on a Ctrl-C or a kill, then exits; a Ctrl-C skips `finally`. Under `npm run` one
 * Ctrl-C arrives twice, from the terminal and from npm, so the later ones are taken and ignored: with nobody listening,
 * a second would end the process half-way through. Returns what stops it listening.
 */
export function onInterrupt(cleanUp: () => Promise<void>): () => void {
  let interrupted = false;
  const onSignal = () => {
    if (interrupted) return;
    interrupted = true;
    logger.warn('Interrupted: removing what the run made');
    void cleanUp()
      .catch((err: unknown) => logger.error('Could not clean up', err))
      .finally(() => process.exit(130));
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);
  return () => {
    // Once interrupted it goes on listening, until the clean-up exits.
    if (interrupted) return;
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
  };
}
