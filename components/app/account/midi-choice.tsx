'use client';

import { SettingRow } from '@/components/app/account/settings-parts';
import { useClockMode } from '@/components/app/sequencer/midi-choices';
import { midiPref } from '@/components/app/synth/midi-pref';
import { MIDI_NOTE, MIDI_UNBLOCK } from '@/components/app/synth/midi-words';
import { useMidi, type MidiPortInfo } from '@/components/app/synth/use-midi';
import { Choices } from '@/components/app/ui/choices';
import { Lamp } from '@/components/app/ui/lamp';
import { PickOne } from '@/components/app/ui/pick-one';
import { Button } from '@/components/ui/button';

const nothing = () => {};

/**
 * The MIDI keyboard, connected or stopped from Settings (`f-account-look` t-472). It is the player's own connection
 * (`useMidi`) and the player's own choice (`midiPref`), with nothing here to play: connected here, a synth's page opened
 * after finds it on. One open in another tab already is left as it is.
 */
export function MidiChoice() {
  const { status, devices, inputs, outputs, connect, disconnect } = useMidi({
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
    <>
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
      <ClockChoice on={status === 'on'} inputs={inputs} outputs={outputs} />
    </>
  );
}

/**
 * The clock (`f-look-new-things` t-478): the sequencer's own two choices (`midi-choices.ts`) as one of three. Follow takes
 * an input there now, and Send the output chosen in the sequencer: choosing one here would move where patterns play.
 */
function ClockChoice({
  on,
  inputs,
  outputs,
}: {
  on: boolean;
  inputs: MidiPortInfo[];
  outputs: MidiPortInfo[];
}) {
  const { mode, source, target, setMode, setSource } = useClockMode(inputs);
  const here = source !== null && inputs.some((i) => i.id === source.id);
  const words =
    mode === 'follow'
      ? here
        ? `Following ${source?.name}. Its Start and Stop play and stop the pattern.`
        : `${source?.name} is not connected, so the sequencer keeps its own time until it is.`
      : mode === 'send'
        ? outputs.some((o) => o.id === target?.id)
          ? `Sent to ${target?.name} while a pattern plays.`
          : `${target?.name} is not connected, so nothing is sent until it is.`
        : [
            inputs.length === 0 &&
              (on ? 'To follow, plug in a MIDI device.' : 'To follow, connect MIDI above first.'),
            !target && 'To send, first choose a MIDI output in the sequencer.',
          ]
            .filter(Boolean)
            .join(' ');
  return (
    <SettingRow
      nameId="set-clock"
      name="Clock"
      says={
        <>
          <p>Follow another device’s tempo, or send this one’s.</p>
          <p role="status">{words}</p>
        </>
      }
      help="Off, the sequencer keeps its own time. Follow takes the tempo, Start and Stop from a device sending MIDI clock to this computer. Send gives the pattern’s to the MIDI output chosen in the sequencer; some synths start their own sequencer on it. These are Clock and Send clock in the sequencer."
      thisBrowser
    >
      <div className="kys-set-midi kys-set-clock">
        <Choices
          label="Clock"
          options={[
            { value: 'off', label: 'Off' },
            {
              value: 'follow',
              label: 'Follow',
              disabled: mode !== 'follow' && inputs.length === 0,
            },
            { value: 'send', label: 'Send', disabled: !target },
          ]}
          value={mode}
          onChange={setMode}
        />
        {mode === 'follow' && here && inputs.length > 1 && (
          <PickOne
            label="Device to follow"
            value={source?.id ?? ''}
            options={inputs.map((i) => ({ value: i.id, label: i.name }))}
            onChange={setSource}
          />
        )}
      </div>
    </SettingRow>
  );
}
