'use client';

/**
 * Web MIDI input: note on/off from any connected keyboard (all channels), the mod wheel (CC 1) and the pitch wheel
 * (pitch bend). And the outputs the
 * same grant reaches (`f-midi-out` t-88), for the sequencer to play on: listed here, so the browser is asked once.
 * And MIDI clock with its Start, Continue, Stop and Song Position (`f-midi-hardware-lead` t-91), handed with the input
 * it came from to whoever `listen`s, for the sequencer to follow.
 *
 * Transliterated from the prototype file `prototype/src/lib/midi.js` (decision D3). One change: the prototype's
 * `frame` status existed for Claude's artifact viewer. The app can still be framed, so the status stays, worded for
 * any page that embeds it.
 *
 * Connecting needs a click the first time; after that it reconnects on load (the browser remembers the permission).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { bendFromMidi } from '@/lib/app/midi/cc';
import { isClockMessage } from '@/lib/app/midi/follow';

/**
 * - `frame`: the page is in a frame that does not pass MIDI permission through, so the browser refuses without
 *   asking. Chrome can say so up front; elsewhere it is only learnt from the refusal.
 */
export type MidiStatus = 'off' | 'asking' | 'on' | 'unsupported' | 'frame' | 'blocked';

interface PolicyDocument extends Document {
  permissionsPolicy?: { allowsFeature?: (feature: string) => boolean };
  featurePolicy?: { allowsFeature?: (feature: string) => boolean };
}

function frameBlocksMidi(): boolean {
  if (typeof document === 'undefined') return false;
  const doc: PolicyDocument = document;
  const fp = doc.permissionsPolicy || doc.featurePolicy;
  try {
    return !!fp && typeof fp.allowsFeature === 'function' && !fp.allowsFeature('midi');
  } catch {
    return false;
  }
}

export interface MidiHandlers {
  noteOn: (n: number, v: number) => void;
  noteOff: (n: number) => void;
  onWheel: (v: number) => void;
  /** The pitch wheel moved: -1..1, 0 at rest (`bendFromMidi`). */
  onBend?: (v: number) => void;
  /** Store whether MIDI should reconnect on the next visit. */
  remember: (on: boolean) => void;
  /** Read what `remember` stored. */
  load: () => boolean;
  /** Hear another tab `remember` something else, until the undo it returns is called. */
  follow?: (onChange: (on: boolean) => void) => () => void;
}

/** A MIDI port: the browser's id for it (stable while it stays plugged in, and across visits) and its name. */
export interface MidiPortInfo {
  id: string;
  name: string;
}

/** Hears a clock message: its bytes, when it arrived (`performance.now()` time), and the id of the input it came on. */
export type ClockListener = (data: Uint8Array, ms: number, input: string) => void;

export interface Midi {
  status: MidiStatus;
  /** The connected inputs' names. */
  devices: string[];
  /** The connected inputs. */
  inputs: MidiPortInfo[];
  /** The connected outputs, kept up to date as devices come and go. */
  outputs: MidiPortInfo[];
  /** The output with this id, while it is connected. */
  output: (id: string) => MIDIOutput | null;
  error: string;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  /** Hears every input's clock messages until the undo it returns is called. */
  listen: (l: ClockListener) => () => void;
}

/** A new list only when it changed: a state change fires for every port opened, and each would re-render the page. */
const samePorts = (was: MidiPortInfo[], now: MidiPortInfo[]) =>
  was.length === now.length && was.every((w, i) => w.id === now[i].id && w.name === now[i].name);

export function useMidi({
  noteOn,
  noteOff,
  onWheel,
  onBend,
  remember,
  load,
  follow,
}: MidiHandlers): Midi {
  // `off` on the server and the first client render alike; the frame check runs after mount.
  const [status, setStatus] = useState<MidiStatus>('off');
  const [devices, setDevices] = useState<string[]>([]);
  const [inputs, setInputs] = useState<MidiPortInfo[]>([]);
  const [outputs, setOutputs] = useState<MidiPortInfo[]>([]);
  const [error, setError] = useState('');
  const access = useRef<MIDIAccess | null>(null);
  const mounted = useRef(false);
  // Each request for access takes a number; only the latest may bind. React's dev double mount runs the reconnect
  // below twice, so two requests are in flight at once, and each grant is its own MIDIAccess with its own inputs:
  // binding both left one attached that Stop MIDI never reached, so the keyboard kept playing with MIDI "off". The bar
  // offers no Connect while asking, but the hook does not rely on that.
  const request = useRef(0);
  const handlers = useRef({ noteOn, noteOff, onWheel, onBend });
  useEffect(() => {
    handlers.current = { noteOn, noteOff, onWheel, onBend };
  });

  // Notes the keyboard holds down: stopping MIDI (or leaving the page) releases them, since their key-ups never arrive.
  const held = useRef(new Set<number>());
  // The input whose pitch wheel is off centre, if one is: unplugged or stopped, its spring back will never arrive.
  const bentBy = useRef<string | null>(null);
  const listeners = useRef(new Set<ClockListener>());
  const onMessage = useCallback((e: MIDIMessageEvent, input: string) => {
    const data = e.data;
    const [st = 0, d1 = 0, d2 = 0] = data ?? [];
    if (st >= 0xf0) {
      if (data && isClockMessage(st)) listeners.current.forEach((l) => l(data, e.timeStamp, input));
      return;
    }
    const type = st & 0xf0;
    if (type === 0x90 && d2 > 0) {
      held.current.add(d1);
      handlers.current.noteOn(d1, d2 / 127);
    } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
      held.current.delete(d1);
      handlers.current.noteOff(d1);
    } else if (type === 0xb0 && d1 === 1) handlers.current.onWheel(d2 / 127);
    else if (type === 0xe0 && data && data.length >= 3) {
      // Both data bytes, or it is not a bend: a short one would read as all the way down.
      const v = bendFromMidi(d1, d2);
      bentBy.current = v === 0 ? null : input;
      handlers.current.onBend?.(v);
    }
  }, []);

  /** Detach from every input and from device changes, and release whatever the keyboard was holding. */
  const detach = useCallback(() => {
    const a = access.current;
    if (a) {
      a.inputs.forEach((input) => {
        input.onmidimessage = null;
      });
      a.onstatechange = null;
    }
    held.current.forEach((n) => handlers.current.noteOff(n));
    held.current.clear();
    // Nor will a MIDI pitch wheel's spring back: a bend one holds goes back to the middle with it. One on screen stays.
    if (bentBy.current !== null) {
      bentBy.current = null;
      handlers.current.onBend?.(0);
    }
  }, []);

  const bind = useCallback(() => {
    const a = access.current;
    if (!a) return;
    const names: string[] = [];
    const ins: MidiPortInfo[] = [];
    a.inputs.forEach((input) => {
      input.onmidimessage = (e) => onMessage(e, input.id);
      if (input.state === 'disconnected') return;
      names.push(input.name || 'MIDI input');
      ins.push({ id: input.id, name: input.name || 'MIDI input' });
    });
    setDevices(names);
    setInputs((was) => (samePorts(was, ins) ? was : ins));
    const outs: MidiPortInfo[] = [];
    a.outputs.forEach((o) => {
      if (o.state !== 'disconnected') outs.push({ id: o.id, name: o.name || 'MIDI output' });
    });
    setOutputs((was) => (samePorts(was, outs) ? was : outs));
  }, [onMessage]);

  const output = useCallback((id: string) => {
    const o = access.current?.outputs.get(id);
    return o && o.state !== 'disconnected' ? o : null;
  }, []);

  const connect = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('requestMIDIAccess' in navigator)) {
      setStatus('unsupported');
      return false;
    }
    if (frameBlocksMidi()) {
      setStatus('frame');
      remember(false);
      return false;
    }
    setStatus('asking');
    const mine = ++request.current;
    try {
      const a = await navigator.requestMIDIAccess({ sysex: false });
      // The page may have gone while the browser asked, or a later request or Stop MIDI overtaken this one: its
      // handlers must not be attached to the inputs.
      if (!mounted.current || mine !== request.current) return false;
      detach();
      access.current = a;
      a.onstatechange = (e: MIDIConnectionEvent | undefined) => {
        // A keyboard unplugged mid-bend never sends its spring back: the bend goes back to the middle with it.
        const p = e?.port;
        if (p?.type === 'input' && p.state === 'disconnected' && p.id === bentBy.current) {
          bentBy.current = null;
          handlers.current.onBend?.(0);
        }
        bind();
      };
      bind();
      setStatus('on');
      setError('');
      remember(true);
      return true;
    } catch (err) {
      if (!mounted.current || mine !== request.current) return false;
      // Whatever was bound before must not go on playing under a status that offers no Stop.
      detach();
      access.current = null;
      setDevices([]);
      setInputs([]);
      setOutputs([]);
      setStatus('blocked');
      setError(err instanceof Error ? err.message : String(err));
      remember(false);
      return false;
    }
  }, [bind, detach, remember]);

  const disconnect = useCallback(() => {
    request.current++;
    detach();
    access.current = null;
    setDevices([]);
    setInputs([]);
    setOutputs([]);
    setStatus('off');
    remember(false);
  }, [detach, remember]);

  useEffect(() => {
    if (frameBlocksMidi()) setStatus('frame');
    else if (load()) void connect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on mount, as the prototype
  // Turned on or off in another tab, on the settings page or a player: this one follows. The browser gives its leave to
  // the whole site, so connecting here asks nothing again. One the browser has refused, or that has no MIDI, goes on
  // saying so.
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  });
  useEffect(
    () =>
      follow?.((on) => {
        const live = statusRef.current === 'on' || statusRef.current === 'asking';
        if (on && !live && statusRef.current !== 'frame') void connect();
        else if (!on && live) disconnect();
      }),
    [follow, connect, disconnect]
  );
  // On unmount, including the device-change listener: left attached, it would re-bind this page's handlers to
  // every input the next time a keyboard is plugged in.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      detach();
    };
  }, [detach]);

  const listen = useCallback((l: ClockListener) => {
    listeners.current.add(l);
    return () => {
      listeners.current.delete(l);
    };
  }, []);

  return { status, devices, inputs, outputs, output, error, connect, disconnect, listen };
}
