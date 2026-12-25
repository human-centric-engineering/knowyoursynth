import type { CSSProperties } from 'react';
import type { SynthModule } from '@/lib/app/synths/contract';
import { moduleOf } from '@/lib/app/synths/lib/modules';

/** The colour of a part of the synth, for its sign (`.kys-phone-sign`), which a pale faceplate darkens. */
export const toneOf = (module: SynthModule): CSSProperties & Record<'--tone', string> => ({
  '--tone': moduleOf(module).tone,
});
