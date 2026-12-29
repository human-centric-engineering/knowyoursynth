/** A cable into LOUDNESS adds to the amplifier, so one from a socket that never rests holds the note open for good. */
import { describe, expect, it } from 'vitest';
import { SOUNDS } from '@/scripts/app/sounds/minimoog-model-d/sounds';

describe('the Minimoog patches', () => {
  it('never send touch or pitch to the loudness, which would sound on after the key is let go', () => {
    const open = SOUNDS.filter((s) =>
      s.steps.some((st) =>
        st.cables?.some(([from, to]) => to === 'j.loudCv' && /^j\.(vel|pitch|kbd)/.test(from))
      )
    ).map((s) => s.id);
    expect(open).toEqual([]);
  });
});
