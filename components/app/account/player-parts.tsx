'use client';

import { MidiChoice } from '@/components/app/account/midi-choice';
import { PanelChoices } from '@/components/app/account/panel-choices';
import { SettingRow, SettingsPart } from '@/components/app/account/settings-parts';
import { useSettings } from '@/components/app/synth/settings';
import { Switch } from '@/components/ui/switch';

/**
 * The parts that are the player's own settings: the panel, and playing (`f-account-look` t-472). Those kept with the
 * account are read once here for both, by the hook the player reads them with.
 */
export function PlayerParts({ userId }: { userId: string }) {
  const settings = useSettings(userId);
  const [keysOn, setKeysOn] = settings.computerKeys;
  return (
    <>
      <SettingsPart id="panel">
        <PanelChoices settings={settings} />
      </SettingsPart>
      <SettingsPart id="playing">
        <div className="kys-set-rows">
          <SettingRow
            nameId="set-computer-keys"
            name="Play from the computer keyboard"
            says="The letters on your keyboard play notes on a synth’s page."
            help="On unless you switch it off. Switch it off if your screen reader or your own shortcuts use the same letters: then no letter plays a note or moves the octave. The keys drawn on the page and a MIDI keyboard still play. Kept with your account, so it is the same wherever you sign in. Signed out, the letters play."
          >
            <Switch
              checked={keysOn}
              onCheckedChange={setKeysOn}
              aria-labelledby="set-computer-keys"
            />
          </SettingRow>
          <MidiChoice />
        </div>
      </SettingsPart>
    </>
  );
}
