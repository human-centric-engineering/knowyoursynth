/**
 * `explain_signal`: the way the sound takes through the panel as it is patched. Run over every synth in the registry
 * for its size and its ids, each id through the real `show_on_panel`, and against known patches on a Model D, a patched
 * semi-modular and two synths of two voices.
 *
 * @see lib/app/tutor/explain-signal.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ synthSound: { findFirst: vi.fn() } }));
vi.mock('@/lib/db/client', () => ({ prisma: db }));
vi.mock('@/lib/logging', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import {
  ExplainSignalCapability,
  PASS_INPUTS,
  SIGNAL_MAX_CHARS,
  SOUND_INPUTS,
} from '@/lib/app/tutor/explain-signal';
import { ShowOnPanelCapability } from '@/lib/app/tutor/show-on-panel';
import { SYNTH_DEFS, type AppSynthDef } from '@/lib/app/synths/defs';
import { controlMap, jackMap, presetState } from '@/lib/app/synths/lib/patch';
import { routingState } from '@/lib/app/synths/lib/routing';
import { getSynthRouting } from '@/lib/app/synths/routing';
import type { CablePair, ControlValues } from '@/lib/app/synths/contract';
import { manyCables, panelContext, synth, testPage } from '@/tests/helpers/tutor';

const tool = new ExplainSignalCapability();
const show = new ShowOnPanelCapability();
const modelD = synth('model-d');

/** The Default patch's own cables with these added: a panel always sends every cable that is in. */
const cablesOf = (def: AppSynthDef, more: CablePair[] = []): CablePair[] => [
  ...presetState(def).cables.map((c): CablePair => [c.from, c.to]),
  ...more,
];

const explain = async (
  def: AppSynthDef,
  panel: { values?: ControlValues; cables?: CablePair[] } = {},
  stage?: string
) => {
  const result = await tool.execute(
    tool.validate(stage === undefined ? {} : { stage }),
    panelContext(def, { values: panel.values, cables: cablesOf(def, panel.cables) })
  );
  if (!result.success) throw new Error(result.error?.message);
  return result.data?.text ?? '';
};

/** One headed list of a result, without its heading. */
const list = (text: string, heading: string): string[] =>
  (text.split('\n\n').find((p) => p.startsWith(heading)) ?? '').split('\n').slice(1);

/** Every word of a result that could be an id: what stands between its separators. */
const words = (text: string): string[] => [
  ...new Set(text.split(/[\s,;|()]+/).map((w) => w.replace(/[.:]$/, ''))),
];

/** Shows every id in a result on the panel, through the real tool, and says what was refused. */
async function refused(def: AppSynthDef, cables: CablePair[], texts: string[]): Promise<string[]> {
  const found = new Set(texts.flatMap(words));
  const controls = [...found].filter((w) => controlMap(def)[w]);
  const jacks = [...found].filter((w) => jackMap(def)[w]);
  const sections = texts.flatMap((t) =>
    [...t.matchAll(/^Sections: (.+)$/gm)].flatMap((m) => m[1].split(', '))
  );
  const lit = [...texts.join('\n').matchAll(/(\S+) > (\S+?)(?= \||$| \()/gm)].flatMap(
    ([, from, to]): CablePair[] => (jackMap(def)[from] && jackMap(def)[to] ? [[from, to]] : [])
  );
  const chunk = <T>(xs: T[], n: number): T[][] =>
    Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, (i + 1) * n));
  const stops = [
    ...chunk(controls, 16).map((c) => ({ title: 'x', text: 'x', controls: c })),
    ...chunk(jacks, 16).map((j) => ({ title: 'x', text: 'x', jacks: j })),
    ...chunk([...new Set(sections)], 8).map((s) => ({ title: 'x', text: 'x', sections: s })),
    ...chunk(lit, 8).map((c) => ({ title: 'x', text: 'x', cables: c })),
  ];
  const problems: string[] = [];
  for (const some of chunk(stops, 8)) {
    const r = await show.execute(show.validate({ stops: some }), panelContext(def, { cables }));
    if (!r.success) problems.push(`${def.id}: ${r.error?.message}`);
  }
  return problems;
}

beforeEach(() => {
  db.synthSound.findFirst.mockReset();
});

describe('explain_signal over every synth', () => {
  it('gives the path, the live and idle parts, the modulation and the cables, as the signal diagram has them', async () => {
    for (const def of SYNTH_DEFS) {
      const routing = getSynthRouting(def);
      if (!routing) throw new Error(`${def.id} has no routing`);
      const text = await explain(def);
      const { values } = presetState(def);
      const state = routingState(def, routing, {
        values,
        cables: cablesOf(def).map(([from, to]) => ({ from, to })),
      });
      const live = [...list(text, 'SOUND PATH NOW'), ...list(text, 'ALSO IN USE')].join('\n');
      const idle = list(text, 'IDLE').join('\n');
      expect(list(text, 'SOUND PATH NOW').at(-1), def.id).toContain(`[${routing.out}]`);
      for (const b of routing.blocks) {
        const [where, other] = state.blocks[b.id] ? [live, idle] : [idle, live];
        expect(where, `${def.id} ${b.id}`).toContain(`[${b.id}]`);
        expect(other, `${def.id} ${b.id}`).not.toContain(`[${b.id}]`);
      }
      expect(text, def.id).toContain('WHAT MOVES WHAT');
      expect(list(text, 'CABLES IN')).toHaveLength(Math.max(1, cablesOf(def).length));
    }
  });

  it('stays short, on the Default patch, on a panel full of cables and for any one stage', async () => {
    for (const def of SYNTH_DEFS) {
      const texts = [
        await explain(def),
        await explain(def, { cables: manyCables(def, 80) }),
        ...(await Promise.all(
          (getSynthRouting(def)?.blocks ?? []).map((b) => explain(def, {}, b.id))
        )),
        ...(await Promise.all(
          [...new Set((getSynthRouting(def)?.blocks ?? []).map((b) => b.symbol ?? b.module))].map(
            (kind) => explain(def, { cables: manyCables(def, 80) }, kind)
          )
        )),
      ];
      for (const t of texts) expect(t.length, def.id).toBeLessThanOrEqual(SIGNAL_MAX_CHARS);
    }
  });

  it('names only controls, jacks, sections and cables show_on_panel accepts', async () => {
    const problems: string[] = [];
    for (const def of SYNTH_DEFS) {
      const more = manyCables(def, 12);
      const texts = [await explain(def, { cables: more })];
      for (const b of getSynthRouting(def)?.blocks ?? [])
        texts.push(await explain(def, { cables: more }, b.id));
      expect(
        words(texts.join('\n')).some((w) => controlMap(def)[w]),
        def.id
      ).toBe(true);
      // every row's ids are the synth's: nothing in an id column is left unread
      for (const row of list(texts[0], 'SOUND PATH NOW')) {
        const ids = (row.split(' | ')[1] ?? '')
          .replace(/^jacks /, '')
          .replace(/ and \d+ more$/, '')
          .split(', ');
        for (const id of ids)
          if (id !== 'nothing on the panel' && !row.startsWith('and '))
            expect(controlMap(def)[id] ?? jackMap(def)[id], `${def.id} ${id}`).toBeDefined();
      }
      problems.push(...(await refused(def, cablesOf(def, more), texts)));
    }
    expect(problems).toEqual([]);
  });
});

describe('the inputs that take sound', () => {
  /** Inputs named as one that takes a signal is, that take a control, a gate or a clock. */
  const CONTROL = new Set([
    ...[
      'gateIn',
      'trigIn',
      'vibIn',
      'portaIn',
      'fmIn',
      'shIn',
      'envfIn',
      'inv1A',
      'inv1B',
      'inv2A',
    ],
    ...['dfmTrigIn', 'dfmVelIn', 'lbTrigIn', 'sbhTrigIn', 'sbhClkIn', 'i9au'],
    // control mixers, sequencer stages, and the modulars' multiples and switch, whose jacks say when they carry sound
    ...['c1i', 'c2i', 'c3i', 'c4i', 's960i', 'dtI', 'mu', 'sw962i'],
  ]);

  it('has every synth’s, so a new one’s input cannot be left out unnoticed', () => {
    const unknown = SYNTH_DEFS.flatMap((def) => {
      const edges = getSynthRouting(def)?.edges ?? [];
      return def.jacks.flatMap((j) => {
        const dest = (j.dir === 'in' && j.dest) || '';
        if (!/(In|Ext|i[np]|[iI]\d|\d[AB]|mix\d|ring[AB])$/.test(dest)) return [];
        const known =
          SOUND_INPUTS.has(dest) ||
          PASS_INPUTS.has(dest) ||
          CONTROL.has(dest) ||
          CONTROL.has(dest.replace(/\d(In)?$/, '')) ||
          edges.some((e) => e.breaks === j.id && e.signal === 'audio');
        return known ? [] : [`${def.id} ${j.id} (${dest})`];
      });
    });
    expect(unknown).toEqual([]);
  });

  it('lists a cable that reaches several oscillators once, as heard if any of them is', async () => {
    const text = await explain(synth('matriarch'), {
      values: { 'mix.osc1': 0, 'mix.osc4': 5 },
      cables: [['j.lfo2_tri', 'j.osc1_pitch']],
    });
    const rows = list(text, 'CABLES IN');
    expect(rows).toHaveLength(1);
    expect(rows[0]).not.toContain('not heard');
  });

  it('follows the sound back through a multiple and a spare VCA', async () => {
    const mult = await explain(synth('grandmother'), {
      cables: [
        ['j.osc1_out', 'j.m1'],
        ['j.m2', 'j.vca_in'],
      ],
    });
    const path = list(mult, 'SOUND PATH NOW').join('\n');
    expect(path).toContain('[osc1]');
    expect(path).toContain('[mult]');
    expect(list(mult, 'WHAT MOVES WHAT').join('\n')).not.toContain('j.osc1_out');
    // the same multiple with an LFO in it, on its way to a pitch, is control
    const lfo = await explain(synth('grandmother'), {
      cables: [
        ['j.lfo_out', 'j.m1'],
        ['j.m2', 'j.osc1_pitch'],
      ],
    });
    expect(list(lfo, 'SOUND PATH NOW').join('\n')).not.toContain('[mult]');
  });

  it('keeps a control input on the path’s own stage out of the sound', async () => {
    const text = await explain(synth('0-coast'), {
      cables: [['j.slope_out', 'j.dynamics_cv']],
    });
    expect(list(text, 'CABLES IN').join('\n')).toContain('control');
  });
});

describe('explain_signal on a Model D', () => {
  it('walks a known patch from the oscillators to the output', async () => {
    const text = await explain(modelD, {
      values: {
        'mix.osc2On': true,
        'mix.osc2': 6,
        'filter.cutoff': 0,
        'filter.contour': 5,
        'filter.emphasis': 4,
      },
    });
    const path = list(text, 'SOUND PATH NOW').map((row) => /\[(.+?)\]/.exec(row)?.[1]);
    expect(path).toEqual(['osc1', 'osc2', 'mixer', 'filter', 'vca', 'output']);
    expect(text).toContain('Mixer [mixer] < Oscillator 1, Oscillator 2');
    expect(text).toContain('Two sources are added together in the mixer');
    expect(text).toContain('The 24 dB filter is low-pass');
    expect(list(text, 'WHAT MOVES WHAT')).toContain(
      'Filter contour > Ladder filter: cutoff | amount filter.contour'
    );
    const also = list(text, 'ALSO IN USE').join('\n');
    expect(also).toMatch(/\[filter_contour\] \| .*fenv\.attack/);
    const idle = list(text, 'IDLE').join('');
    expect(idle).toContain('Noise [noise]');
    expect(idle).not.toContain('filter_contour');
  });

  it('says of one stage why a connection is off', async () => {
    const text = await explain(modelD, {}, 'filter');
    expect(text).toContain('Ladder filter [filter]: in use.');
    expect(text).toContain('Slope: 24 dB per octave (4 poles)');
    expect(text).toContain('filter.contour at its lowest');
    expect(text).toContain('off at mod.toFilter');
  });

  it('takes a kind of part, those in use first, and names what it has when it has no such stage', async () => {
    expect(await explain(modelD, {}, 'env')).toMatch(/^Loudness contour \[\w+\]: in use/);
    const bad = await tool.execute({ stage: 'constructor' }, panelContext(modelD));
    expect(bad.success).toBe(false);
    expect(bad.error?.code).toBe('unknown_stage');
    expect(bad.error?.message).toContain('[filter]');
  });

  it('refuses without a panel', async () => {
    const r = await tool.execute({}, { userId: 'u', agentId: 'a' });
    expect(r.error?.code).toBe('no_panel');
  });
});

describe('explain_signal on a patched semi-modular', () => {
  const grandmother = synth('grandmother');
  const cable: CablePair = ['j.lfo_out', 'j.vca_in'];

  it('names the wire a cable replaces, and what falls out of use with it', async () => {
    const before = await explain(grandmother);
    expect(list(before, 'SOUND PATH NOW').join('\n')).toContain('[vcf]');
    const text = await explain(grandmother, { cables: [['j.osc1_out', 'j.vca_in']] });
    const [row] = list(text, 'CABLES IN');
    expect(row).toContain('j.osc1_out > j.vca_in');
    expect(row).toContain('replaces the wire inside from Low pass filter');
    expect(list(text, 'SOUND PATH NOW').join('\n')).toContain('Amplifier [vca] < Oscillator 1');
    expect(list(text, 'IDLE').join('')).toContain('[vcf]');
    // nor does it describe the filter the sound now goes round
    expect(text).not.toContain('filter is low-pass');
  });

  it('says from the stage it was cut off from that the cable is in the way', async () => {
    const text = await explain(grandmother, { cables: [cable] }, 'vcf');
    expect(text).toContain('idle');
    expect(text).toContain('replaced by the cable j.lfo_out > j.vca_in');
  });
});

describe('explain_signal on a synth of two voices', () => {
  it('has both channels of the CS-80 when both are mixed in, and one when one is', async () => {
    const cs80 = synth('cs-80');
    const both = await explain(cs80, { values: { 'mix.mix': 5 } });
    const path = list(both, 'SOUND PATH NOW').join('\n');
    expect(path).toContain('[ch1_vcf]');
    expect(path).toContain('[ch2_vcf]');
    expect(both).toMatch(/Channel I/);
    expect(both).toMatch(/Channel II/);
    const one = await explain(cs80);
    expect(list(one, 'IDLE').join('')).toContain('[ch2_vcf]');
    expect(one).not.toContain('Channel II:');
  });

  it('tells the modules of a 2-XM apart', async () => {
    const text = await explain(synth('2-xm'), { values: { 'xm2.level': 7 } });
    expect(text).toMatch(/XM1/);
    expect(list(text, 'SOUND PATH NOW').join('\n')).toMatch(/XM2 VCF/);
  });

  it('says which way is more on a lever with its most at the bottom', async () => {
    const text = await explain(synth('cs-80'), {}, 'ringmod');
    expect(text).toMatch(/ring\.mod \([^)]+\) = [^;]+ \(down is more\)/);
    expect(await explain(modelD, {}, 'filter')).not.toContain('down is more');
  });
});

describe('explain_signal and the open lesson', () => {
  const run = (page: ReturnType<typeof testPage>, stage?: string) =>
    tool.execute(stage ? { stage } : {}, panelContext(modelD, { page }));

  it('names the steps of an open library patch, for go_to_step', async () => {
    db.synthSound.findFirst.mockResolvedValue({
      steps: [{ title: 'Open the filter' }, { title: 'Shape the note' }],
    });
    const text = (await run(testPage())).data?.text ?? '';
    expect(text).toContain('1 Open the filter\n2 Shape the note');
    expect(db.synthSound.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { synthId: 'model-d', slug: 'open-bass' } })
    );
  });

  it('keeps a long lesson on a full panel inside the limit', async () => {
    db.synthSound.findFirst.mockResolvedValue({
      steps: Array.from({ length: 40 }, () => ({ title: 'A long step title '.repeat(4) })),
    });
    for (const def of SYNTH_DEFS) {
      const result = await tool.execute(
        {},
        panelContext(def, { page: testPage(), cables: cablesOf(def, manyCables(def, 80)) })
      );
      expect(result.data?.text.length, def.id).toBeLessThanOrEqual(SIGNAL_MAX_CHARS);
    }
  });

  it('asks for none for a patch that is not the library’s, or for one stage', async () => {
    await run(testPage({ patch: { from: 'own' } }));
    await run(testPage(), 'filter');
    expect(db.synthSound.findFirst).not.toHaveBeenCalled();
  });

  it('still answers when they cannot be read', async () => {
    db.synthSound.findFirst.mockRejectedValue(new Error('down'));
    const result = await run(testPage());
    expect(result.success).toBe(true);
    expect(result.data?.text).toContain('SOUND PATH NOW');
  });
});

describe('explain_signal keeps a part that is heard out of the idle list', () => {
  const idle = (text: string) => list(text, 'IDLE').join('\n');

  it('has the Model 15’s noise on the path through mixer channel 3, and by a cable in its place', async () => {
    const def = synth('model-15');
    const values = { ...presetState(def).values, 'osc2.wave': 'saw', 'mix.3': 6 };
    const text = await explain(def, { values });
    expect(idle(text)).not.toContain('[noise]');
    expect(text).toMatch(/Mixer \[mixer\] < .*Noise/i);
    const pink = await explain(def, { values, cables: [['j.pink', 'j.mix3']] });
    expect(idle(pink)).not.toContain('[noise]');
    const sub = await explain(def, { values: { ...values, 'osc2.wave': 'saw+sub' } });
    expect(idle(sub)).toContain('[noise]');
  });

  it('has a filter that rings by itself on the path, and says so', async () => {
    const def = synth('syntrx-ii');
    const base = presetState(def).values;
    const cables: CablePair[] = [['r.vcf', 'c.out1']];
    const run = (res: number) =>
      tool.execute(
        tool.validate({}),
        panelContext(def, { values: { ...base, 'vcf.level': 8, 'vcf.res': res }, cables })
      );
    const text = (await run(8)).data?.text ?? '';
    expect(idle(text)).not.toContain('[vcf]');
    expect(list(text, 'SOUND PATH').join()).toContain('[vcf]');
    expect(text).toContain('What you see is the filter ringing by itself');
    expect(idle((await run(3)).data?.text ?? '')).toContain('[vcf]');
  });

  it('says what is heard with every oscillator idle, of the whole path and of the filter', async () => {
    const def = synth('model-15');
    const values = {
      ...presetState(def).values,
      'mix.1': 0,
      'mix.2': 0,
      'mix.3': 0,
      'vcf.res': 10,
    };
    for (const stage of [undefined, 'filter'])
      expect(await explain(def, { values }, stage)).toContain(
        'What you see is the filter ringing by itself'
      );
  });

  it('opens a Kobol VCA from its VOLUME jack, and drops VCO 2 when its output is taken', async () => {
    const def = synth('kobol');
    const values = { ...presetState(def).values, 'vca1.level': 0, 'vca2.level': 5 };
    expect(idle(await explain(def, { values }))).toContain('[vco1]');
    const opened = await explain(def, { values, cables: [['j.ads1Out', 'j.vco1Vol']] });
    expect(list(opened, 'SOUND PATH').join()).toContain('[vco1]');
    const taken = await explain(def, { values, cables: [['j.vco2Out', 'j.vco1Wave']] });
    expect(list(taken, 'SOUND PATH').join()).not.toContain('[vco2]');
    expect(await explain(def, { values, cables: [['j.vco2Out', 'j.vco1Wave']] }, 'vco2')).toContain(
      'switched off by the cable j.vco2Out > j.vco1Wave'
    );
  });

  it('files an oscillator that only moves another under what moves what, not on the path', async () => {
    const def = synth('pro-800');
    const values = presetState(def).values;
    const text = await explain(def, {
      values: {
        ...values,
        'pmod.oscb': 5,
        'pmod.freqA': true,
        'pmod.filter': true,
      },
    });
    expect(list(text, 'WHAT MOVES WHAT').join('\n')).toMatch(/: cutoff/);
    expect(list(text, 'SOUND PATH').join('\n')).not.toMatch(/\[polymod\]/);
  });
});
