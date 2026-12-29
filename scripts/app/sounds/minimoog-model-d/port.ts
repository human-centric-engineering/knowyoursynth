/**
 * The Minimoog Model D's library, ported from the Behringer Model D's specs (t-386; owner: reuse the Model D's patches
 * and patterns where feasible). The two share every control they have in common, under the Model D's ids
 * (`defs/minimoog-kit.ts`), so a Model D sound is a Minimoog sound wherever it uses nothing the Minimoog lacks.
 *
 * A sound is left out when it needs what the Minimoog has not got, or when its words do:
 *
 * - MOD DEPTH above 0 (the Minimoog's depth is its mod wheel, which a lesson cannot hold up), the high-pass FILTER MODE,
 *   cables (the Model D's jacks are not the Minimoog's), or the two decay switches set apart (the Minimoog has one);
 * - a TUNE or FREQUENCY past the Minimoog's printed range;
 * - words naming any of those, the Behringer, or its desktop case: what the lesson says must be true of this panel.
 *
 * What is kept is mapped: MOD DEPTH at 0, FILTER MODE on low-pass and FILTER DECAY are dropped (each is the Minimoog's
 * only state, or follows LOUD DECAY), and LOUD DECAY becomes DECAY, whose notes say it sets the filter contour's release
 * too. The Minimoog's GLIDE switch starts on, and the GLIDE knob is turned to give the Model D's glide time, since the
 * two knobs follow different curves. The panel's names the prose uses are the Minimoog's, and "the Model D" in it
 * becomes "the Minimoog".
 *
 * Pure: `sounds.ts` hands the Model D's specs in, and `write.ts` writes what comes out. The Model D's lane and wheel
 * sounds are not ported: their patterns are written by the Model D's own writers. A sound left out for its modulation
 * alone may come over by `wheel-ports.ts`, with it on the mod wheel. Every Model D sound that does not port
 * still reaches the Minimoog's library as a sibling sound; one that does is served once, as the Minimoog's own
 * (`synth-families.md`).
 */
import type { ControlValue, ControlValues, PresetTweak } from '@/lib/app/synths/contract';
import type { SoundSpec, StepSpec } from '@/scripts/app/sounds/lesson-writer';

/** Model D controls the Minimoog lacks, each with the only value it may hold in a sound that ports. */
const DROPPED: Record<string, ControlValue | null> = {
  'mod.depth': 0,
  'filter.mode': 'lp',
  // follows LOUD DECAY, which the sound must set the same (`decaysApart`)
  'env.filterDecay': null,
};
const RENAMED: Record<string, string> = { 'env.loudDecay': 'env.decay' };
/** The Minimoog's printed ranges, where they are narrower than the Model D's. */
const RANGE: Record<string, number> = { 'ctl.tune': 2, 'osc2.freq': 7, 'osc3.freq': 7 };

/**
 * Words a ported lesson may not say: what the Minimoog lacks, and the Behringer itself. The switch labels are matched
 * in capitals only, since "the loudness decay" in lower case is the DECAY TIME knob, which the Minimoog has.
 */
const REFUSED: RegExp[] = [
  /MOD DEPTH|FILTER MODE|FILTER DECAY|LOUD(NESS)? DECAY|MOD SOURCE|1V\/OCT|LFO CV|FC GATE|LC GATE|FILT CONT|LOUD CONT|CUT CV|LOUD CV|\bHP\b/,
  /high-pass|highpass|decay switches|depth knob|Behringer|desktop|Eurorack|keyboardless|no keys|no wheels?\b|cable|patch(ed)? (it |the )?(in|into|to)\b|jack|\bMIX (jack|out)/i,
];

/**
 * The Model D's panel names, as the Minimoog prints them. A bare DECAY in capitals is the contour's knob, DECAY TIME,
 * except where it names the Minimoog's DECAY switch ("DECAY on", "DECAY off", "DECAY switch").
 */
const WORDS: [RegExp, string][] = [
  [/\bMOD MIX\b/g, 'MODULATION MIX'],
  [/\bOSC 3\b/g, 'OSC. 3'],
  [/\bATTACK\b(?! TIME)/g, 'ATTACK TIME'],
  [/\bDECAY\b(?! TIME| on\b| off\b| switch)/g, 'DECAY TIME'],
  [/\bSUSTAIN\b(?! LEVEL)/g, 'SUSTAIN LEVEL'],
  [/\bthe Model D\b/g, 'the Minimoog'],
  [/\bThe Model D\b/g, 'The Minimoog'],
  [/\bModel D oscillators\b/g, 'Minimoog oscillators'],
  [/\bEXT IN VOLUME\b/g, 'EXTERNAL INPUT VOLUME'],
  [/\bMAIN OUT\b(?!PUT)/g, 'MAIN OUTPUT'],
];
const words = (s: string): string => WORDS.reduce((t, [re, to]) => t.replace(re, to), s);

/** What the Minimoog's one DECAY switch does that the Model D's LOUD DECAY does not, said on its note. */
const DECAY_NOTE = 'The same switch sets the filter contour’s release.';

/** The Model D's GLIDE time at `v` (its readout), and the Minimoog GLIDE position that gives it, to a tenth. */
const glideOnMinimoog = (v: number): number =>
  Math.round(10 * Math.cbrt((Math.pow(v / 10, 2) * 2) / 10) * 10) / 10;
const mapValue = (id: string, v: ControlValue): ControlValue =>
  id === 'ctl.glide' && typeof v === 'number' ? glideOnMinimoog(v) : v;

/** GLIDE positions quoted in words about the knob, moved with its setting so the slide times beside them stay true. */
const glideWords = (text: string): string =>
  text.replace(
    /\b(to|about|[Tt]ry|then|with|[Cc]ompare|At|Past) (\d+(?:\.\d+)?)\b(?!\.\d| ?ms)/g,
    (_, before: string, at: string) => `${before} ${glideOnMinimoog(Number(at))}`
  );

/** Why a sound cannot port, or `null` when it can. */
export function portProblem(s: SoundSpec): string | null {
  const at: ControlValues = {};
  for (const st of s.steps) {
    if (st.cables?.length || st.unplug?.length) return 'cables';
    Object.assign(at, st.set ?? {});
  }
  for (const [id, only] of Object.entries(DROPPED))
    if (only !== null && id in at && at[id] !== only) return `${id} ${String(at[id])}`;
  if ((at['env.filterDecay'] ?? true) !== (at['env.loudDecay'] ?? true)) return 'decays apart';
  for (const [id, max] of Object.entries(RANGE))
    if (typeof at[id] === 'number' && Math.abs(at[id]) > max) return `${id} out of range`;
  for (const t of s.tweaks) if (t.id in DROPPED) return `tweak on ${t.id}`;
  const text = [
    s.name,
    s.ref,
    s.blurb,
    s.how,
    // context on a dropped control goes with it, as its notes do
    ...Object.entries(s.context)
      .filter(([id]) => !(id in DROPPED))
      .map(([, c]) => c),
    ...s.tweaks.flatMap((t) => [t.try, t.hear]),
    ...s.steps.flatMap((st) => [
      st.title,
      st.why,
      st.listen ?? '',
      // notes on a dropped control go with it
      ...Object.entries(st.notes ?? {})
        .filter(([id]) => !(id in DROPPED))
        .map(([, n]) => n),
    ]),
  ];
  const refused = text.flatMap((t) => REFUSED.map((re) => re.exec(t)?.[0])).find(Boolean);
  return refused ? `says "${refused}"` : null;
}

const mapId = (id: string): string => RENAMED[id] ?? id;

function mapStep(st: StepSpec): StepSpec {
  const set = st.set
    ? Object.fromEntries(
        Object.entries(st.set)
          .filter(([id]) => !(id in DROPPED))
          .map(([id, v]) => [mapId(id), mapValue(id, v)])
      )
    : undefined;
  const notes = st.notes
    ? Object.fromEntries(
        Object.entries(st.notes)
          .filter(([id]) => !(id in DROPPED))
          .map(([id, n]) => [
            mapId(id),
            id === 'env.loudDecay' ? `${words(n)} ${DECAY_NOTE}` : wordsFor(id, n),
          ])
      )
    : undefined;
  return {
    title: words(st.title),
    module: st.module,
    why: words(st.why),
    ...(set && Object.keys(set).length > 0 && { set }),
    ...(notes && Object.keys(notes).length > 0 && { notes }),
    ...(st.listen !== undefined && { listen: words(st.listen) }),
  };
}

const wordsFor = (id: string, text: string): string =>
  id === 'ctl.glide' ? glideWords(words(text)) : words(text);
const mapTweak = (t: PresetTweak): PresetTweak => ({
  id: mapId(t.id),
  try: wordsFor(t.id, t.try),
  hear: wordsFor(t.id, t.hear),
});

/** The Model D's specs that port, mapped onto the Minimoog. */
export function portModelD(specs: readonly SoundSpec[]): SoundSpec[] {
  return specs
    .filter((s) => portProblem(s) === null)
    .map((s) => ({
      ...s,
      name: words(s.name),
      ref: words(s.ref),
      blurb: words(s.blurb),
      how: words(s.how),
      steps: s.steps.map(mapStep).filter((st) => st.set || st.why || st.listen),
      context: Object.fromEntries(
        Object.entries(s.context)
          .filter(([id]) => !(id in DROPPED))
          .map(([id, c]) => [mapId(id), wordsFor(id, c)])
      ),
      tweaks: s.tweaks.map(mapTweak),
    }));
}
