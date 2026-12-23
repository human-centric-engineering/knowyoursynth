/**
 * What each step of a library patch's lesson is called, for the tutor. Apart from `read.ts` for the reason
 * `unusual.ts` is: the seeds load the tutor's tools, and `read.ts` brings the sign-in configuration with it. It does not
 * ask who is reading; the caller has already checked they may play the synth.
 */
import { z } from 'zod';
import { prisma } from '@/lib/db/client';

const StepsSchema = z.array(z.object({ title: z.string() }));

/** The titles of a library patch's steps in order, step 1 first; none for a patch the synth does not have. */
export async function getLessonSteps(synthId: string, slug: string): Promise<string[]> {
  const row = await prisma.synthSound.findFirst({
    where: { synthId, slug },
    select: { steps: true },
  });
  const steps = StepsSchema.safeParse(row?.steps);
  return steps.success ? steps.data.map((s) => s.title) : [];
}
