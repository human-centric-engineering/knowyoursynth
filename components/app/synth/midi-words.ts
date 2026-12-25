/**
 * What is said about MIDI, for the player's MIDI dialog (`bar-controls.tsx`) and the settings page's MIDI keyboard
 * (`f-account-look` t-472), so the two say the same.
 */
import type { MidiStatus } from '@/components/app/synth/use-midi';

export const MIDI_NOTE: Record<MidiStatus, string> = {
  off: 'MIDI is off.',
  asking: 'Waiting for the browser to allow MIDI…',
  on: '',
  unsupported:
    'This browser has no MIDI support. Chrome and Edge on a computer do; Safari does not.',
  frame:
    'MIDI keyboards cannot connect while this page is shown inside another site. Open it on its own.',
  blocked:
    'MIDI was not allowed. If you did not see a browser prompt, the page this is shown in does not permit MIDI.',
};

/** How to connect a keyboard, in the MIDI dialog. */
export const MIDI_STEPS = [
  'Plug the keyboard into this computer by USB (or a USB MIDI interface), and switch it on.',
  'Use Chrome or Edge on a computer. Safari and phones cannot hear MIDI keyboards.',
  'Press Connect MIDI below, and choose Allow when the browser asks.',
  'Play: notes play the panel, and the mod wheel moves its mod wheel. A keyboard plugged in later is picked up straight away.',
] as const;

/** What to do when the browser said no, in the MIDI dialog. */
export const MIDI_UNBLOCK = [
  'Click the icon at the left of the address bar, open Site settings, and set MIDI devices to Allow.',
  'Reload the page, then press Try MIDI again.',
  'If this page is shown inside another site, open it on its own: the site around it may not pass MIDI on.',
] as const;
