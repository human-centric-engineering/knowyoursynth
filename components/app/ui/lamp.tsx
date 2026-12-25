/**
 * A lamp: unlit, lit in blue-green (what is chosen), lit in amber (what is on or sounding on the instrument) or red
 * (recording). Decoration beside words that say the same, so it is hidden from a screen reader.
 *
 * The bulbs on a faceplate's rails and the sequencer are `.kys-led` (`synth.css`), drawn as hardware.
 */

export type LampState = 'off' | 'guide' | 'on' | 'recording';

export function Lamp({ state = 'off' }: { state?: LampState }) {
  return (
    <span aria-hidden="true" className="kys-dot" data-lit={state === 'off' ? undefined : state} />
  );
}
