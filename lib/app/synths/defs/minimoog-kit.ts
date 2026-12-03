/**
 * What the Minimoog family's two Model D voices share (t-386): Behringer's Model D (`defs/model-d.ts`) and Moog's own
 * reissue (`defs/minimoog-model-d.ts`) print the same scales on the same knobs and turn them into the same times,
 * frequencies and waves, so both read them from here. Moved out of `model-d.ts` unchanged; its goldens hold it to
 * that.
 */
import type { ControlOption, KnobScale, OscParams } from '@/lib/app/synths/contract';
import { type CurvePoint, expMap, pwl } from '@/lib/app/synths/lib/maps';

// Contour time scale as printed on the panel: 10 M-SEC · 200 · 600 · 1 SEC · 5 · 10
const ENV_PTS: CurvePoint[] = [
  [0, 0.003],
  [2, 0.2],
  [4, 0.6],
  [6, 1],
  [8, 5],
  [10, 10],
];
export const envTime = (v: number): number => pwl(v, ENV_PTS, true);
export const ENV_SCALE: KnobScale = {
  ticks: 11,
  labels: [
    { at: 0, text: '10' },
    { at: 2, text: '200' },
    { at: 4, text: '600' },
    { at: 6, text: '1' },
    { at: 8, text: '5' },
    { at: 10, text: '10' },
  ],
};
export const S10: KnobScale = { nums: [0, 2, 4, 6, 8, 10], ticks: 11 };
export const cutoffHz = (v: number): number => expMap((v + 5) / 10, 20, 20000);
export const lfoHz = (v: number): number => expMap(v / 10, 0.05, 200);

export const RANGES: ControlOption[] = [
  { v: 'lo', label: 'LO', a: -100 },
  { v: '32', label: "32'", a: -60 },
  { v: '16', label: "16'", a: -20 },
  { v: '8', label: "8'", a: 20 },
  { v: '4', label: "4'", a: 60 },
  { v: '2', label: "2'", a: 100 },
];
export const RANGE_SEMI: Record<string, number> = {
  lo: -72,
  32: -24,
  16: -12,
  8: 0,
  4: 12,
  2: 24,
};
export const wavePositions = (third: string): ControlOption[] =>
  ['tri', third, 'saw', 'sq', 'wide', 'narrow'].map((v, i) => ({ v, label: '', a: -100 + i * 40 }));
export const WAVE_MIX: Record<string, Pick<OscParams, 'mix' | 'pw'>> = {
  tri: { mix: { tri: 1 }, pw: 0.5 },
  shark: { mix: { shark: 1 }, pw: 0.5 },
  rsaw: { mix: { rsaw: 1 }, pw: 0.5 },
  saw: { mix: { saw: 1 }, pw: 0.5 },
  sq: { mix: { pulse: 1 }, pw: 0.5 },
  wide: { mix: { pulse: 1 }, pw: 0.3 },
  narrow: { mix: { pulse: 1 }, pw: 0.14 },
};
