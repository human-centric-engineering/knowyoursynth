'use client';

import { useCallback, useRef, useState } from 'react';

import { SynthPanel } from '@/components/app/panel/synth-panel';
import { Inspector } from '@/components/app/synth/inspector';
import { Keyboard } from '@/components/app/synth/keyboard';
import type { AudioState } from '@/components/app/learn/use-lesson-engine';
import type { SynthDesign } from '@/lib/app/catalogue/designs';
import type { ControlValue, ControlValues, PatchCable, SynthDef } from '@/lib/app/synths/contract';
import { faceView } from '@/lib/app/synths/lib/patch';

/**
 * The lesson's panel (`f-learn` t-376): the synth's own live faceplate with its Explain sections, the inspector beside
 * it and the keyboard under it, as the synth page has them (`components/app/synth/synth-page.tsx`), without the page's
 * sequencer, library or effects. What the panel shows is the lesson's: its values come from the lesson and go back to
 * it, so a knob turned here moves the lesson's drawings and a lesson slider turns the knob.
 */

export interface LivePanelProps {
  synthName: string;
  /** The synth as its panel is drawn (`layoutDef`): null until the definition arrives; `failed` when it could not. */
  def: SynthDef | null;
  failed: boolean;
  design: SynthDesign;
  values: ControlValues;
  cables: PatchCable[];
  onChange: (id: string, v: ControlValue | null) => void;
  onConnect: (from: string, to: string) => void;
  onRemoveCable: (i: number) => void;
  onUnplug: (from: string, to: string) => void;
  wheel: number;
  onWheel: (w: number | ((w: number) => number)) => void;
  noteOn: (n: number) => void;
  noteOff: (n: number) => void;
  /** The engine could not take this panel. */
  error: string;
  /** Whether sound has started: `error` when the browser would not start it. */
  audio: AudioState;
}

export function LivePanel({
  synthName,
  def,
  failed,
  design,
  values,
  cables,
  onChange,
  onConnect,
  onRemoveCable,
  onUnplug,
  wheel,
  onWheel,
  noteOn,
  noteOff,
  error,
  audio,
}: LivePanelProps) {
  const [explain, setExplain] = useState(false);
  const [octave, setOctave] = useState(0);
  const [hold, setHold] = useState(false);
  // Hold, as the synth page has it: a note started under Hold keeps sounding after its key comes up, until a fresh
  // press (with every key up) replaces it, or Hold goes off. A note started before Hold went on still stops on release.
  const down = useRef(new Map<number, number>());
  const held = useRef(new Set<number>());
  const keyOn = useCallback(
    (n: number) => {
      if (hold) {
        if (down.current.size === 0) {
          held.current.forEach((h) => noteOff(h));
          held.current.clear();
        }
        held.current.add(n);
      }
      down.current.set(n, (down.current.get(n) ?? 0) + 1);
      noteOn(n);
    },
    [hold, noteOn, noteOff]
  );
  const keyOff = useCallback(
    (n: number) => {
      const presses = down.current.get(n) ?? 0;
      // Another input still pressing this note keeps it sounding.
      if (presses > 1) {
        down.current.set(n, presses - 1);
        return;
      }
      down.current.delete(n);
      if (hold && held.current.has(n)) return;
      noteOff(n);
    },
    [hold, noteOff]
  );
  const onHold = (h: boolean) => {
    if (!h) {
      // Only notes whose key is up: one still pressed stops when it comes up.
      held.current.forEach((n) => {
        if (!down.current.has(n)) noteOff(n);
      });
      held.current.clear();
    }
    // Hold starts clean: a release that never arrived does not keep it from replacing what it holds.
    down.current.clear();
    setHold(h);
  };
  const face = def ? faceView(def) : null;

  return (
    <section className="band live" id="panel" aria-label={`The ${synthName} panel`}>
      <div className="wrap">
        <div className="live-head">
          <h2 className="kys-section-title">Play along on the {synthName}</h2>
          <button
            type="button"
            className="tog"
            aria-pressed={explain}
            onClick={() => setExplain((e) => !e)}
          >
            Explain sections
          </button>
        </div>
        <p className="say wide">
          Play the keyboard, turn a knob and watch the drawings below follow it. Point at any part
          of the panel to read what it does.
        </p>
        <div className="live-grid">
          <div className="live-panel kys-scroll">
            {def && face ? (
              <div className="live-frame" style={{ aspectRatio: `${face.w}/${face.h}` }}>
                <SynthPanel
                  def={def}
                  values={values}
                  cables={cables}
                  areasOn={explain}
                  onChange={onChange}
                  onConnect={onConnect}
                  onRemoveCable={onRemoveCable}
                  onNote={(n, on) => (on ? keyOn(n) : keyOff(n))}
                  design={design}
                />
              </div>
            ) : (
              <p className="live-wait" role="status">
                {failed
                  ? `The ${synthName} panel could not be loaded. The drawings below still work.`
                  : `Loading the ${synthName} panel…`}
              </p>
            )}
            {audio === 'error' && (
              <p className="live-error" role="alert">
                The browser did not start the sound. Press a key again to try once more.
              </p>
            )}
            {error && (
              <p className="live-error" role="alert">
                The sound could not start for this panel. The drawings below still work.
              </p>
            )}
          </div>
          {def && (
            <div className="live-inspector">
              <Inspector
                def={def}
                values={values}
                target={null}
                preset={null}
                cables={cables}
                onChange={onChange}
                onConnect={onConnect}
                onUnplug={onUnplug}
              />
            </div>
          )}
        </div>
        {def && (
          <div className="live-keys">
            <Keyboard
              octave={octave}
              onOctave={setOctave}
              wheel={wheel}
              onWheel={onWheel}
              hold={hold}
              onHold={onHold}
              // Nothing on this page hears the computer's keys.
              typed={false}
              noteOn={keyOn}
              noteOff={keyOff}
            />
          </div>
        )}
      </div>
    </section>
  );
}
