/**
 * Doepfer Dark Energy (2009), t-423: the first version. The voice, the panel and the back are `dark-energy-kit.ts`, shared
 * with its two successors; what is its own there is the 24 dB low-pass filter of the CEM3394 chip with LFM, XFM that only
 * opens it, the triangle or sawtooth of SHAPE, a VCA that is linear with an exponential foot, and a VCA A socket that
 * takes the AM source's place. Spec: `.context/app/synth-data/dark-energy/dark-energy.synth.json`.
 */
import { darkEnergy } from '@/lib/app/synths/defs/dark-energy-kit';

const darkEnergy1 = darkEnergy({
  id: 'dark-energy',
  name: 'Dark Energy',
  year: 2009,
  heritage: 'Doepfer’s A-100 modular circuits in a desktop box',
  summary:
    'A small analogue mono synth: one oscillator with a square and a sawtooth or triangle at once, a 24 dB low-pass filter from the Curtis CEM3394 chip that the oscillator itself can shake (LFM), one envelope in three speed ranges and two LFOs that reach audio rate. Nine sockets on the front and five on the back patch it to itself or to a modular.',
  badge: 'DARK ENERGY',
});

export default darkEnergy1;
