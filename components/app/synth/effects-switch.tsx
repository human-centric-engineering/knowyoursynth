'use client';

/**
 * The effects rack's switch, outside the rack (`f-patch-effects` t-483): which effects are on, and one press to hear
 * the synth without them and with them again as they were. On the Play deck's bar it is half of the Effects switch;
 * under 1024 px and on the phone player it stands alone, for a patch that comes with effects.
 *
 * A patch that comes with effects keeps them named here while they are off, so it is never forgotten that it has them.
 */

import { Power } from 'lucide-react';
import { TraySwitch } from '@/components/app/synth/play-deck';
import { PlayerTip } from '@/components/app/synth/player-tip';
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { FX_DEFAULT, rackForPatch, type RackFx } from '@/lib/app/synths/audio/fx';

/** The rack's units in the order the sound goes through them, by the names on their cards. */
export const FX_UNITS = [
  ['drive', 'Drive'],
  ['chorus', 'Chorus'],
  ['delay', 'Delay'],
  ['reverb', 'Reverb'],
] as const;

/** The units switched on in the rack, whether or not the rack is. */
export const rackUnits = (fx: RackFx): string[] =>
  FX_UNITS.filter(([id]) => fx[id].on).map(([, name]) => name);

/** The units a patch comes with. */
export const patchUnits = (fx: PatternFx): string[] =>
  FX_UNITS.filter(([id]) => fx[id]).map(([, name]) => name);

/** "Delay", "Delay and Reverb", "Drive, Delay and Reverb". */
export const inWords = (names: string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export interface EffectsProps {
  fx: RackFx;
  /** The effects the patch on the panel comes with, if any. */
  patchFx: PatternFx | null;
  onChange: (fx: RackFx) => void;
}

/** A rack nobody has touched and no patch has set: as it is in a browser whose patch was chosen before it had effects. */
const untouched = (fx: RackFx): boolean =>
  JSON.stringify(fx) === JSON.stringify({ ...FX_DEFAULT, on: false });

/** The rack a press leaves: off, or on as it was left. An untouched one is set to the patch's own effects. */
const pressed = ({ fx, patchFx }: Pick<EffectsProps, 'fx' | 'patchFx'>): RackFx =>
  patchFx && untouched(fx) ? rackForPatch(fx, patchFx) : { ...fx, on: !fx.on };

/** What the switch says: the units heard, or those a press would bring back. */
function said({ fx, patchFx }: Pick<EffectsProps, 'fx' | 'patchFx'>) {
  const units = rackUnits(fx.on ? fx : pressed({ fx, patchFx }));
  const what = inWords(units) || 'No effect';
  const comes = patchFx ? `This patch comes with ${inWords(patchUnits(patchFx))}. ` : '';
  return {
    names: fx.on || patchFx ? units : [],
    label: `Effects: ${what}`,
    help: fx.on
      ? `${comes}Press to hear the synth without effects.`
      : patchFx
        ? `${comes}Press to hear it with ${what === inWords(patchUnits(patchFx)) ? 'them' : what}.`
        : `Press to hear the synth through ${units.length ? what : 'the effects rack'}.`,
  };
}

/** The Effects switch on the Play deck's bar: its tray, with what is on named under it, and the rack's power beside it. */
export function EffectsTraySwitch({
  open,
  onPress,
  ...rack
}: EffectsProps & { open: boolean; onPress: () => void }) {
  const { names, label, help } = said(rack);
  const { fx, onChange } = rack;
  return (
    <div className="kys-fx-pair" data-on={fx.on || undefined}>
      <TraySwitch
        name="Effects"
        word={
          <span className="kys-fx-word">
            Effects
            {names.length > 0 && <span className="kys-fx-names">{names.join(' · ')}</span>}
          </span>
        }
        help="Drive, chorus, delay and reverb after the synth."
        on={open}
        onPress={onPress}
      />
      <PlayerTip name={fx.on ? 'Effects on' : 'Effects off'} help={help}>
        <button
          type="button"
          aria-pressed={fx.on}
          aria-label={label}
          onClick={() => onChange(pressed(rack))}
          className="kys-fx-power"
        >
          <Power size={15} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </PlayerTip>
    </div>
  );
}

/** The switch on its own, where the rack is out of sight: only while there is something to switch. */
export function EffectsChip(rack: EffectsProps) {
  const { names, label, help } = said(rack);
  const { fx, patchFx, onChange } = rack;
  if (!fx.on && !patchFx) return null;
  return (
    <button
      type="button"
      aria-pressed={fx.on}
      aria-label={label}
      title={help}
      onClick={() => onChange(pressed(rack))}
      className="kys-deck-cap kys-fx-chip"
    >
      <span className="kys-deck-led" aria-hidden="true" />
      Effects
      <span className="kys-fx-names">{names.join(' · ')}</span>
    </button>
  );
}
