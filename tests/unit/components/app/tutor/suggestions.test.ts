/**
 * The questions an empty tutor panel suggests (`f-tutor-guide` t-443) suit the synth that is open.
 *
 * @see components/app/tutor/suggestions.ts
 */
import { describe, expect, it } from 'vitest';
import { DRUM_SYNTHS, suggestionsFor } from '@/components/app/tutor/suggestions';
import { getSynthDef, SYNTH_DEFS } from '@/lib/app/synths/defs';
import { synth } from '@/tests/helpers/tutor';

const asks = (id: string) => suggestionsFor(synth(id)).join('\n');

describe('suggestionsFor', () => {
  it('offers six different questions on every synth, a walk round first', () => {
    for (const def of SYNTH_DEFS) {
      const list = suggestionsFor(def);
      expect(new Set(list).size, def.id).toBe(6);
      expect(list[0]).toBe('Show me round this synth');
    }
  });

  it('asks about a cable only where one can go from a jack to a jack', () => {
    expect(asks('grandmother')).toMatch(/cable/);
    for (const def of SYNTH_DEFS.filter((d) => d.jacks.length === 0))
      expect(suggestionsFor(def).join(' '), def.id).not.toMatch(/cable|patch point|jack/i);
    // Jacks, but none the engine can take a cable between.
    expect(synth('poly-d').jacks.length).toBeGreaterThan(0);
    expect(asks('poly-d')).not.toMatch(/cable/);
  });

  it('asks for a pad and chords only where chords can be played', () => {
    expect(asks('deepmind-12d')).toMatch(/warm pad[\s\S]*chord pattern/);
    for (const id of ['model-d', 'sub-37', 'microfreak', 'dfam'])
      expect(asks(id), id).not.toMatch(/chord|pad/);
    expect(asks('model-d')).toMatch(/bass/);
  });

  it('asks a drum synth for drums, not a bass', () => {
    for (const id of DRUM_SYNTHS) {
      expect(getSynthDef(id), id).not.toBeNull();
      expect(asks(id), id).toMatch(/kick drum/);
      expect(asks(id), id).not.toMatch(/bass/);
    }
  });
});
