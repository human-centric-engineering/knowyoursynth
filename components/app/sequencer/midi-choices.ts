'use client';

/**
 * What is chosen about MIDI out and the clock, apart from what acts on it (`use-midi-out.ts`, `use-clock-in.ts`), so the
 * settings page and the sequencer read and write the same two choices (`f-look-new-things` t-478). Both are kept in this
 * browser only: they are about what is plugged into this computer.
 */

import { useCallback } from 'react';
import { z } from 'zod';
import { STORAGE_KEYS, useStoredPref } from '@/components/app/synth/storage';
import type { Midi, MidiPortInfo } from '@/components/app/synth/use-midi';

/** Where the pattern plays while an output is chosen. */
export const MIDI_PLAYS = ['midi', 'both', 'synth'] as const;
export type MidiPlays = (typeof MIDI_PLAYS)[number];

const MidiPortSchema = z.object({ id: z.string().min(1).max(256), name: z.string().max(256) });

const MidiOutChoiceSchema = z.object({
  output: MidiPortSchema.nullable(),
  channel: z.number().int().min(1).max(16),
  plays: z.enum(MIDI_PLAYS),
  /** The outputs MIDI clock is sent to (t-89): left out by a choice kept before there was a clock. */
  clock: z.array(z.string().min(1).max(256)).max(64).optional().catch(undefined),
});
export type MidiOutChoice = z.infer<typeof MidiOutChoiceSchema>;
const NO_CHOICE: MidiOutChoice = { output: null, channel: 1, plays: 'midi' };

export const useMidiOutChoice = (): [MidiOutChoice, (next: MidiOutChoice) => void] =>
  useStoredPref(STORAGE_KEYS.midiOut, MidiOutChoiceSchema, NO_CHOICE);

/** MIDI clock is on for the chosen output. */
export const sendsClock = ({ output, clock }: MidiOutChoice): boolean =>
  output !== null && (clock ?? []).includes(output.id);

/** The choice with the clock on or off for its output; the others keep theirs. */
export function withClock(choice: MidiOutChoice, on: boolean): MidiOutChoice {
  const id = choice.output?.id;
  if (id === undefined) return choice;
  const rest = (choice.clock ?? []).filter((o) => o !== id);
  return { ...choice, clock: on ? [...rest, id].slice(-64) : rest };
}

const ClockChoiceSchema = z.object({ input: MidiPortSchema.nullable() });
type ClockChoice = z.infer<typeof ClockChoiceSchema>;
const INTERNAL: ClockChoice = { input: null };

export const useClockChoice = (): [ClockChoice, (next: ClockChoice) => void] =>
  useStoredPref(STORAGE_KEYS.midiClock, ClockChoiceSchema, INTERNAL);

/** The sequencer keeps its own time, follows an input's clock, or sends its own to the chosen output. */
export type ClockMode = 'off' | 'follow' | 'send';

/** The clock as one choice of three, over the two the sequencer keeps. */
export function useClockMode(inputs: Midi['inputs']): {
  mode: ClockMode;
  /** The input followed, plugged in or not. */
  source: MidiPortInfo | null;
  /** The output the clock is or would be sent to; null with none chosen, or none sent anything (Synth only). */
  target: MidiPortInfo | null;
  setMode: (mode: ClockMode) => void;
  setSource: (id: string) => void;
} {
  const [{ input: source }, setClock] = useClockChoice();
  const [out, setOut] = useMidiOutChoice();
  const target = out.plays === 'synth' ? null : out.output;
  const setMode = useCallback(
    (mode: ClockMode) => {
      setClock({ input: mode === 'follow' ? (inputs[0] ?? null) : null });
      // One of the three: a followed clock's input unplugged is not a reason to start sending.
      if (sendsClock(out) !== (mode === 'send')) setOut(withClock(out, mode === 'send'));
    },
    [inputs, out, setClock, setOut]
  );
  const setSource = useCallback(
    (id: string) => {
      const input = inputs.find((i) => i.id === id);
      if (input) setClock({ input });
    },
    [inputs, setClock]
  );
  return {
    mode: source ? 'follow' : target && sendsClock(out) ? 'send' : 'off',
    source,
    target,
    setMode,
    setSource,
  };
}
