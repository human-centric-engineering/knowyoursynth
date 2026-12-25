'use client';

import { useSyncExternalStore } from 'react';

import { PanelPicture } from '@/components/app/shell/panel-picture';
import { Lamp } from '@/components/app/ui/lamp';
import { useTheme } from '@/hooks/use-theme';
import { PALETTE } from '@/lib/app/synths/lib/palette';

type Look = 'dark' | 'light' | 'device';

const dark = PALETTE.dark.stage;
const light = PALETTE.light.stage;
/** Each look, and the stage a panel stands on in it. */
const LOOKS: readonly { look: Look; word: string; stage: string }[] = [
  { look: 'dark', word: 'Dark', stage: dark },
  { look: 'light', word: 'Light', stage: light },
  {
    look: 'device',
    word: 'Match my device',
    stage: `linear-gradient(90deg, ${dark} 50%, ${light} 50%)`,
  },
];

const never = () => () => {};

/**
 * Dark, light, or whatever the device is set to: the same choice as the header's sun and moon, which always picks one
 * of the two. Matching the device is having no choice stored, so that one clears it.
 */
export function LookChoice({
  pictured,
  size,
}: {
  /** The synth whose panel stands in each. */
  pictured: string;
  size: { width: number; height: number } | null;
}) {
  const { choice, setTheme, clearTheme } = useTheme();
  // The server cannot know the choice, so nothing is marked until the page is awake.
  const awake = useSyncExternalStore(
    never,
    () => true,
    () => false
  );
  const chosen: Look | null = awake ? (choice ?? 'device') : null;
  return (
    <fieldset className="kys-look">
      <legend className="sr-only">Look</legend>
      {LOOKS.map(({ look, word, stage }) => (
        <label key={look} className="kys-look-card">
          <input
            type="radio"
            name="kys-look"
            value={look}
            className="sr-only"
            checked={chosen === look}
            onChange={() => (look === 'device' ? clearTheme() : setTheme(look))}
          />
          <span className="kys-look-stage" style={{ background: stage }}>
            {size && <PanelPicture id={pictured} size={size} alt="" />}
          </span>
          <span className="kys-look-word">
            <Lamp state={chosen === look ? 'guide' : 'off'} />
            {word}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
