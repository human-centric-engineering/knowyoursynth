'use client';

/**
 * Playing a patch outside its synth's page (`f-play-anywhere` t-479, grown out of `f-learn`'s lesson engine): the voice's
 * settings for a panel, a patch's riff or pattern on it, and quiet again. Sound Design Intro, the cards and Home all play
 * through here, on the app's one engine.
 *
 * It brings the engine and what a definition is read with, so a page with cards imports it only when one is pressed
 * (`patch-player.ts`).
 */

import { getEngine } from '@/components/app/synth/engine';
import { focusStore, highlightStore, meterStore } from '@/components/app/synth/stores';
import { compileLoop, seededRng, type ModChange } from '@/lib/app/sequencer/compile';
import { resolveMods } from '@/lib/app/sequencer/lanes';
import type { Pattern, PatternFx } from '@/lib/app/sequencer/pattern';
import type { Engine } from '@/lib/app/synths/audio/engine';
import { FX_DEFAULT, rackForPatch } from '@/lib/app/synths/audio/fx';
import {
  voiceMode,
  type ParamChange,
  type PatternLoop,
} from '@/lib/app/synths/audio/pattern-player';
import type { ControlValues, EngineParams, PatchCable, Phrase } from '@/lib/app/synths/contract';
import type { AppSynthDef } from '@/lib/app/synths/defs';
import { defaultPatchSound } from '@/lib/app/synths/default-patch';
import { cablesToEngine } from '@/lib/app/synths/lib/patch';
import { splitPerformance } from '@/lib/app/synths/lib/performance';
import { tempoBpmOf } from '@/lib/app/synths/lib/tempo';

export interface Panel {
  values: ControlValues;
  cables: PatchCable[];
}

/** What a patch plays: its pattern where it has a whole one, else its riff. */
export interface Tune {
  phrase: Phrase;
  pattern: Pattern | null;
}

const patchedJacks = (cables: PatchCable[]) =>
  Object.fromEntries(cables.flatMap((c) => [[c.to, true] as const, [c.from, true] as const]));

/** The voice's settings for a panel, the mod wheel (0 to 1) and the pitch wheel (-1 to 1). */
export function panelParams(
  def: AppSynthDef,
  { values, cables }: Panel,
  wheel = 0,
  bend = 0
): EngineParams {
  const p = def.toEngine(values, { wheel, bend, patched: patchedJacks(cables) });
  p.cables = cablesToEngine(def, cables, values);
  p.wheel = wheel;
  return p;
}

/** Sound on. Call it inside the press that asked, before anything is waited for; it throws where sound can't start. */
export async function startSound(engine: Engine = getEngine()): Promise<void> {
  if (!engine.running) await engine.resume();
  meterStore.set((m) => (m.power ? m : { ...m, power: true }));
}

/**
 * Nothing is heard until something is played, a patch that drones by itself too. What is lit on the panel stays: someone
 * may be at a knob.
 */
export function hush(def: AppSynthDef, panel: Panel, engine: Engine = getEngine()): void {
  engine.rest();
  // Its settings again, which a synth that drones by itself needs before its next note.
  turnPanel(def, panel, null, engine);
}

/** Everything sounding stops, a patch that drones by itself too, and what it lit goes out. */
export function silence(engine: Engine = getEngine()): void {
  engine.rest();
  highlightStore.set([]);
  focusStore.set(null);
}

/** The short phrase of a patch with none of its own: what the synth's Default patch plays. */
export const shortPhrase = (def: AppSynthDef): Phrase => defaultPatchSound(def).phrase;

/** How hard a key on screen, or on the computer, is struck: the synth page's. */
const KEY_VELOCITY = 0.85;

/** Its own draws every time, so a step with a chance of playing keeps its mind while a knob is turned. */
const SEED = 1;

/**
 * A pattern as one loop, every part of its chain in turn, with its mod lanes as this synth plays them. The sequencer
 * compiles each pass afresh; here nobody is there to, so what changes from pass to pass is as the first ones have it.
 */
function wholeLoop(def: AppSynthDef, panel: Panel, pattern: Pattern): PatternLoop {
  const rng = seededRng(SEED);
  const notes: PatternLoop['notes'] = [];
  const mods: ModChange[] = [];
  let beats = 0;
  let from: number | undefined;
  for (let loop = 0; loop < pattern.chain.length; loop++) {
    const pass = compileLoop(pattern, { loop, rng, from });
    for (const [beat, note, length, velocity] of pass.notes)
      notes.push(
        velocity === undefined
          ? [beat + beats, note, length]
          : [beat + beats, note, length, velocity]
      );
    for (const [beat, set] of pass.mods) mods.push([beat + beats, set]);
    beats += pass.beats;
    from = pass.to;
  }
  const own = voiceMode(panelParams(def, panel));
  const laneParams = (set: ControlValues): ParamChange[1] => {
    try {
      const { values, wheel, bend } = splitPerformance(def, set);
      const p = panelParams(def, { ...panel, values: { ...panel.values, ...values } }, wheel, bend);
      // A lane can't move the voice between mono, poly and dual, as on the synth's page.
      return voiceMode(p) === own ? p : null;
    } catch {
      return null;
    }
  };
  const params = resolveMods(def, mods).map(([beat, set]): ParamChange => [
    beat,
    set && laneParams(set),
  ]);
  return { notes, beats, ...(params.length > 0 ? { params } : {}) };
}

/** Plays a patch from its top, round and round until `silence`. Throws where the engine can't take the panel. */
export function playTune(
  def: AppSynthDef,
  panel: Panel,
  tune: Tune,
  engine: Engine = getEngine()
): void {
  // Worked out before anything stops, so a panel that fails leaves nothing half done.
  const p = panelParams(def, panel);
  // A synth with a tempo knob plays at the knob's.
  const knob = tempoBpmOf(def, panel.values);
  const loop = tune.pattern && wholeLoop(def, panel, tune.pattern);
  engine.send({ type: 'panic' });
  engine.send({ type: 'params', p });
  if (tune.pattern && loop) engine.send({ type: 'pattern', loop, bpm: knob ?? tune.pattern.bpm });
  else
    engine.send({
      type: 'phrase',
      phrase: { ...tune.phrase, bpm: knob ?? tune.phrase.bpm, loop: true },
    });
}

/**
 * The panel has moved while `playing` (null: only the keys play it): heard at once, mod lanes included. One put on after
 * `silence` stays silent until it is played, a patch that drones by itself too.
 */
export function turnPanel(
  def: AppSynthDef,
  panel: Panel,
  playing: Tune | null,
  engine: Engine = getEngine()
): void {
  const quiet = engine.resting;
  engine.send({ type: 'params', p: panelParams(def, panel) });
  if (quiet) engine.rest();
  if (playing?.pattern?.lanes?.length)
    engine.send({ type: 'patternEdit', loop: wholeLoop(def, panel, playing.pattern) });
}

/** A key goes down, or up. */
export function pressKey(note: number, on: boolean, engine: Engine = getEngine()): void {
  engine.send(on ? { type: 'noteOn', n: note, v: KEY_VELOCITY } : { type: 'noteOff', n: note });
}

/** The effects a patch comes with; off for one that brings none. */
export function setEffects(fx: PatternFx | null, engine: Engine = getEngine()): void {
  engine.setFx(fx ? rackForPatch(FX_DEFAULT, fx) : FX_DEFAULT);
}
