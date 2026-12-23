/**
 * The Mother-32 family's map (t-418, t-419): Moog's Mother-32 and Behringer's CRAVE, which recreates it. Their
 * definitions are built from one kit (`defs/mother-32-kit.ts`), so every control and jack the two share has the same id
 * and carries as it is. The CRAVE adds a SUSTAIN level, an arpeggiator, REC and PAGE, PHONES and MIDI out.
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';

export const MOTHER_32_FAMILY: FamilyMap = {
  family: 'mother-32',
  links: [
    { from: 'mother-32', to: 'crave' },
    {
      from: 'crave',
      to: 'mother-32',
      lacks: {
        'eg.sustain_level': 'The Mother-32 has no sustain level: its SUSTAIN switch holds at full',
        'arp.on': 'The Mother-32 has no arpeggiator',
        'seq.rec': 'The Mother-32 records with SHIFT and RUN / STOP',
        'seq.page': 'The Mother-32 shows its pages with SHIFT and the short keys',
        'j.phones': 'The Mother-32’s headphones go in the output at the back',
        'j.midi_out': 'The Mother-32 has only a MIDI input',
      },
    },
  ],
};
