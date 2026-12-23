/**
 * Doepfer Dark Energy III (2018), t-425: the last version. The voice, the panel and the back are `dark-energy-kit.ts`,
 * shared with the first two; what is its own there is the linear VCA, the triangle back on SHAPE, and the two LFO reset
 * sockets where the others have LFO1 and Envelope outputs.
 * Spec: `.context/app/synth-data/dark-energy-iii/dark-energy-iii.synth.json`.
 */
import { darkEnergy } from '@/lib/app/synths/defs/dark-energy-kit';

const darkEnergy3 = darkEnergy({
  id: 'dark-energy-iii',
  name: 'Dark Energy III',
  year: 2018,
  heritage: 'The 2012 Dark Energy II, with a linear VCA and LFO resets',
  summary:
    'The last Dark Energy: the II’s 12 dB filter, faded by one knob from low-pass through notch and high-pass to band-pass, with a linear amplifier, an oscillator that needs no warming up and a socket to restart each LFO. One oscillator with a square and a sawtooth or triangle at once, one envelope in three speed ranges and two LFOs that reach audio rate.',
  badge: 'DARK ENERGY III',
});

export default darkEnergy3;
