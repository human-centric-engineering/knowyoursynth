/**
 * Doepfer Dark Energy II (2012), t-424: the redesign after the CEM3394 ran out. The voice, the panel and the back are
 * `dark-energy-kit.ts`, shared with the first version and the III; what is its own there is the clipped and inverted
 * second sawtooth of SHAPE and the exponential VCA. The 12 dB filter with MODE, and XFM either way of its centre, are
 * the III's too. Spec: `.context/app/synth-data/dark-energy-ii/dark-energy-ii.synth.json`.
 */
import { darkEnergy } from '@/lib/app/synths/defs/dark-energy-kit';

const darkEnergy2 = darkEnergy({
  id: 'dark-energy-ii',
  name: 'Dark Energy II',
  year: 2012,
  heritage: 'The 2009 Dark Energy, redesigned round a new oscillator and filter',
  summary:
    'The second Dark Energy, redesigned when the first one’s chip ran out: one oscillator with a square and a sawtooth at once, a 12 dB filter that one knob fades from low-pass through notch and high-pass to band-pass, an exponential amplifier, one envelope in three speed ranges and two LFOs that reach audio rate. Nine sockets on the front, five on the back.',
  badge: 'DARK ENERGY II',
});

export default darkEnergy2;
