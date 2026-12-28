'use client';

import { SettingRow } from '@/components/app/account/settings-parts';
import type { PageSettings } from '@/components/app/synth/settings';
import { PanelViewSchema, STORAGE_KEYS, useStoredPref } from '@/components/app/synth/storage';
import type { PanelView } from '@/components/app/synth/routes';
import { Switch } from '@/components/ui/switch';

const HARDWARE: PanelView = { outline: false, long: false };
/**
 * How panels are shown (`f-account-look` t-472): the player's own settings, read from and written to the stores the
 * player uses, so a change on either page is the other's too. Hover help and less movement go with the account; the outline is about
 * this screen and stays in the browser.
 */
export function PanelChoices({ settings }: { settings: PageSettings }) {
  const [tipsOn, setTipsOn] = settings.tips;
  const [still, setStill] = settings.lessMovement;
  const [view, setView] = useStoredPref(STORAGE_KEYS.view, PanelViewSchema, HARDWARE);
  return (
    <div className="kys-set-rows">
      <SettingRow
        nameId="set-tips"
        name="Hover help"
        says="The card that explains a control when you point at it."
        help="On unless you switch it off. The Inspector beside the panel explains every control either way. Kept with your account, so it is the same wherever you sign in."
      >
        <Switch checked={tipsOn} onCheckedChange={setTipsOn} aria-labelledby="set-tips" />
      </SettingRow>
      <SettingRow
        nameId="set-outline"
        name="Draw panels as an outline"
        says="A plain diagram, easier to read than the faceplate."
        help="Every synth is then drawn as lines and labels in place of its hardware. Off unless you switch it on. In the player it is Hardware or Outline, under the panel."
        thisBrowser
      >
        <Switch
          checked={view.outline}
          onCheckedChange={(outline) => setView({ ...view, outline })}
          aria-labelledby="set-outline"
        />
      </SettingRow>
      <SettingRow
        nameId="set-still"
        name="Less movement"
        says="Panels change without animating."
        help="Knobs, cables and patches go straight to where they are going, and pages jump rather than scroll. Lamps still show the sound. Off unless you switch it on. If your device already asks for less movement, that holds here whatever this says. Kept with your account, so it is the same wherever you sign in."
      >
        <Switch checked={still} onCheckedChange={setStill} aria-labelledby="set-still" />
      </SettingRow>
    </div>
  );
}
