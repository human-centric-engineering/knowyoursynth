/**
 * The settings page's parts, in the order they stand: each one's id, which is its anchor (`/settings#synth-lists` is
 * linked to from My synths and Publish), and its heading.
 */
export const SETTINGS_PARTS = {
  look: 'Look',
  panel: 'Panel',
  playing: 'Playing and MIDI',
  'synth-profile': 'Synth profile',
  'synth-lists': 'Your synths',
  account: 'Account',
  privacy: 'Privacy and data',
} as const;
export type SettingsPartId = keyof typeof SETTINGS_PARTS;

export const SETTINGS_PART_IDS: readonly SettingsPartId[] = [
  'look',
  'panel',
  'playing',
  'synth-profile',
  'synth-lists',
  'account',
  'privacy',
];
