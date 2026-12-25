/**
 * Whether MIDI reconnects by itself (`kys.midi`): the one choice behind the player's MIDI button and the MIDI keyboard
 * on the settings page (`f-account-look` t-472), for {@link useMidi}, which both use. Kept in this browser only, since
 * it is this browser that was given leave to use MIDI.
 *
 * Read when a page opens and not followed after that: a tab opens MIDI only when asked to there, or when it was opened
 * with the choice on. If every open tab followed, two players with sound on would both play what the keyboard plays.
 */
import { STORAGE_KEYS, readStored, writeStored } from '@/components/app/synth/storage';

export const midiPref = {
  remember: (on: boolean): void => writeStored(STORAGE_KEYS.midi, on),
  load: (): boolean => readStored(STORAGE_KEYS.midi) === true,
};
