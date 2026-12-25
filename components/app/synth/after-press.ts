/**
 * Runs `then` when the press under way ends, just before the click it makes.
 *
 * In the player's frame (`player-frame.css`) a strip or a drawer that is put away gives its room to the panel, which is
 * drawn bigger at once. Put away as a press begins, it would move what is being pressed out from under the pointer: the
 * click would miss, and a knob would be left behind. Returns a way to call it off.
 */
export function afterPress(then: () => void): () => void {
  const stop = () => {
    window.removeEventListener('pointerup', end, true);
    window.removeEventListener('pointercancel', end, true);
  };
  const end = () => {
    stop();
    then();
  };
  window.addEventListener('pointerup', end, true);
  window.addEventListener('pointercancel', end, true);
  return stop;
}
