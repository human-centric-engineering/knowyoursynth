'use client';

import { SettingRow } from '@/components/app/account/settings-parts';
import { midiPref } from '@/components/app/synth/midi-pref';
import { MIDI_NOTE, MIDI_UNBLOCK } from '@/components/app/synth/midi-words';
import { useMidi } from '@/components/app/synth/use-midi';
import { Lamp } from '@/components/app/ui/lamp';
import { Button } from '@/components/ui/button';

const nothing = () => {};

/**
 * The MIDI keyboard, connected or stopped from Settings (`f-account-look` t-472). It is the player's own connection
 * (`useMidi`) and the player's own choice (`midiPref`), with nothing here to play: connected here, a synth's page opened
 * after finds it on. One open in another tab already is left as it is.
 */
export function MidiChoice() {
  const { status, devices, connect, disconnect } = useMidi({
    noteOn: nothing,
    noteOff: nothing,
    onWheel: nothing,
    ...midiPref,
  });
  const heard = status === 'on' && devices.length > 0;
  const words =
    status !== 'on'
      ? MIDI_NOTE[status]
      : heard
        ? `Connected: ${devices.join(', ')}.`
        : 'MIDI is on, but no keyboard is connected. Plug one in and it is picked up straight away.';
  return (
    <div className="kys-set-rows">
      <SettingRow
        nameId="set-midi"
        name="MIDI keyboard"
        says={
          <>
            <p role="status">{words}</p>
            {status === 'blocked' && (
              <ol aria-label="If the browser blocked it" className="kys-set-steps">
                {MIDI_UNBLOCK.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </>
        }
        help="Play the panel from a keyboard plugged into this computer. Your browser asks for leave the first time. Once connected, it reconnects by itself on each synth's page you open, until you stop it. A page open in another tab already stays as it is."
        thisBrowser
      >
        <div className="kys-set-midi">
          <Lamp state={heard ? 'guide' : 'off'} />
          {status === 'on' ? (
            <Button variant="secondary" onClick={disconnect}>
              Stop MIDI
            </Button>
          ) : (
            status !== 'unsupported' &&
            status !== 'frame' && (
              <Button
                variant="secondary"
                onClick={() => void connect()}
                disabled={status === 'asking'}
              >
                {status === 'blocked' ? 'Try MIDI again' : 'Connect MIDI'}
              </Button>
            )
          )}
        </div>
      </SettingRow>
    </div>
  );
}
