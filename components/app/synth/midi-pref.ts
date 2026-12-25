/**
 * Whether MIDI reconnects by itself (`kys.midi`): the one choice behind the player's MIDI button and the MIDI keyboard
 * on the settings page (`f-account-look` t-472). Kept in this browser only, since it is this browser that was given
 * leave to use MIDI. For {@link useMidi}, which both use: turned on or off in one tab, it follows in the others.
 */
import {
  STORAGE_KEYS,
  followStored,
  readStored,
  writeStored,
} from '@/components/app/synth/storage';

export const midiPref = {
  remember: (on: boolean): void => writeStored(STORAGE_KEYS.midi, on),
  load: (): boolean => readStored(STORAGE_KEYS.midi) === true,
  follow: (onChange: (on: boolean) => void): (() => void) =>
    followStored(STORAGE_KEYS.midi, (value) => onChange(value === true)),
};
