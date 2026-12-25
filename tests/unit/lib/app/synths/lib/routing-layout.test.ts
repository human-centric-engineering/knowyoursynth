/**
 * Where the routing view draws each block and link (`layoutRouting`): Model D's routing, and small routings made to
 * show one rule each.
 *
 * @see lib/app/synths/lib/routing-layout.ts
 */
import { describe, expect, it } from 'vitest';
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';
import { BLOCK_H, BLOCK_MIN_W, BLOCK_W, layoutRouting } from '@/lib/app/synths/lib/routing-layout';
import type { RoutingLayout } from '@/lib/app/synths/lib/routing-layout';
import { SYNTH_ROUTINGS } from '@/lib/app/synths/routing';
import { routing as crave } from '@/lib/app/synths/routing/crave';
import { routing as modelD } from '@/lib/app/synths/routing/model-d';

const block = (id: string, over: Partial<RoutingBlock> = {}): RoutingBlock => ({
  id,
  name: id,
  module: 'util',
  description: id,
  ...over,
});
const edge = (id: string, from: string, to: string, signal: RoutingEdge['signal'] = 'audio') => ({
  id,
  from,
  to,
  signal,
});
const small = (blocks: string[], edges: RoutingEdge[]): SynthRouting => ({
  synth: 'test',
  out: 'out',
  blocks: blocks.map((b) => block(b)),
  edges,
  jacks: {},
});

/** The points an SVG path from `layoutRouting` passes through, coordinates in order. */
const points = (d: string) =>
  [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));

/** The ids of the blocks a path runs through, along its lines and not only at its corners. A line on a side is not in. */
const crossed = (l: RoutingLayout, d: string) => {
  const ps = points(d);
  return Object.values(l.blocks)
    .filter((b) =>
      ps.slice(1).some((q, i) => {
        const p = ps[i];
        return (
          Math.max(p.x, q.x) > b.x + 1 &&
          Math.min(p.x, q.x) < b.x + l.blockW - 1 &&
          Math.max(p.y, q.y) > b.y + 1 &&
          Math.min(p.y, q.y) < b.y + l.blockH - 1
        );
      })
    )
    .map((b) => b.id);
};

describe('layoutRouting: Model D', () => {
  const layout = layoutRouting(modelD);
  const col = (id: string) => layout.blocks[id].col;

  it('runs the audio left to right: sources, mixer, filter, amplifier, output', () => {
    const sources = ['osc1', 'osc2', 'osc3', 'noise', 'ext_in'];
    expect(new Set(sources.map(col)).size).toBe(1);
    expect(col('mixer')).toBe(col('osc1') + 1);
    expect(col('filter')).toBe(col('mixer') + 1);
    expect(col('vca')).toBe(col('filter') + 1);
    expect(col('output')).toBe(col('vca') + 1);
    // The output is the last column.
    expect(Math.max(...Object.values(layout.blocks).map((b) => b.col))).toBe(col('output'));
  });

  it('puts the main line straight across, level with the middle of the sources', () => {
    const ys = ['mixer', 'filter', 'vca', 'output'].map((b) => layout.blocks[b].y);
    expect(new Set(ys).size).toBe(1);
    expect(ys[0]).toBe(layout.blocks.osc3.y);
  });

  it('puts the modulation, pitch and contours beneath the audio, a contour right under what it opens', () => {
    const control = ['midi', 'pitch_bus', 'mod_bus', 'lfo', 'filter_contour', 'loudness_contour'];
    const lowestAudio = Math.max(
      ...Object.values(layout.blocks)
        .filter((b) => b.band === 'audio')
        .map((b) => b.y)
    );
    for (const b of control) {
      expect(layout.blocks[b].band).toBe('control');
      expect(layout.blocks[b].y).toBeGreaterThan(lowestAudio + BLOCK_H);
    }
    expect(col('loudness_contour')).toBe(col('vca'));
    expect(col('lfo')).toBe(col('mod_bus') - 1);
    expect(col('midi')).toBe(0);
  });

  it('runs a contour straight up to the part it is under', () => {
    const up = layout.edges.find((e) => e.from === 'loudness_contour' && e.to === 'vca');
    const ps = points(up?.d ?? '');
    expect(ps).toHaveLength(2);
    expect(ps[0].x).toBe(ps[1].x);
    expect(ps[0].y).toBe(layout.blocks.loudness_contour.y);
    expect(ps[1].y).toBe(layout.blocks.vca.y + layout.blockH);
    expect(up).toMatchObject({ turn: -90, back: false });
  });

  it('runs the sound along the main line without a bend', () => {
    for (const [from, to] of [
      ['mixer', 'filter'],
      ['filter', 'vca'],
      ['vca', 'output'],
    ]) {
      const e = layout.edges.find((x) => x.from === from && x.to === to);
      expect(new Set(points(e?.d ?? '').map((p) => p.y)).size, `${from} to ${to}`).toBe(1);
    }
  });

  it('draws the output fed back to the external input as a back link', () => {
    expect(layout.edges.find((e) => e.id === 'c45')).toMatchObject({
      from: 'output',
      to: 'ext_in',
      back: true,
    });
  });

  it('overlaps no two blocks, and fits them all in the drawing', () => {
    const all = Object.values(layout.blocks);
    for (const a of all) {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x + BLOCK_W).toBeLessThanOrEqual(layout.width);
      expect(a.y + BLOCK_H).toBeLessThanOrEqual(layout.height);
      for (const b of all)
        if (a !== b)
          expect(
            a.x + BLOCK_W <= b.x ||
              b.x + BLOCK_W <= a.x ||
              a.y + BLOCK_H <= b.y ||
              b.y + BLOCK_H <= a.y
          ).toBe(true);
    }
  });

  it('draws two edges between the same blocks apart', () => {
    const [pitch, bend] = ['c01', 'c02'].map((id) => layout.edges.find((e) => e.id === id)?.d);
    expect(pitch).toBeDefined();
    expect(pitch).not.toBe(bend);
  });

  it('starts every link on the edge of its source and ends it on the edge of its target', () => {
    for (const e of layout.edges) {
      const ps = points(e.d);
      const [a, z] = [ps[0], ps[ps.length - 1]];
      const [f, t] = [layout.blocks[e.from], layout.blocks[e.to]];
      expect(a.x === f.x + layout.blockW || a.y === f.y, e.id).toBe(true);
      expect(z.x === t.x || z.y === t.y || z.y === t.y + layout.blockH, e.id).toBe(true);
      expect(e.end).toEqual([z.x, z.y]);
      // Every part of it runs along or up and down.
      ps.slice(1).forEach((p, i) => expect(p.x === ps[i].x || p.y === ps[i].y, e.id).toBe(true));
    }
  });

  it('lays out a cable between two blocks, and leaves out one whose end is no block', () => {
    const l = layoutRouting(modelD, [
      { id: 'cable:0', from: 'lfo', to: 'filter' },
      { id: 'cable:1', from: 'lfo', to: 'nowhere' },
    ]);
    expect(l.cables.map((c) => c.id)).toEqual(['cable:0']);
    expect(l.cables[0].d.startsWith(`M${l.blocks.lfo.x + BLOCK_W},`)).toBe(true);
    // The blocks are in the columns and rows they were in without it.
    const places = (x: RoutingLayout) =>
      Object.values(x.blocks).map(({ id, col: c, band }) => ({ id, c, band }));
    expect(places(l)).toEqual(places(layout));
  });

  it('lays the same routing out the same way every time', () => {
    expect(layoutRouting(modelD)).toEqual(layout);
  });
});

describe('layoutRouting: every synth', () => {
  it.each(SYNTH_ROUTINGS.map((x) => [x.synth, x] as const))(
    'runs no line of %s through a block, at two widths',
    (_, routing) => {
      for (const room of [
        { w: 1244, h: 428 },
        { w: 880, h: 428 },
      ]) {
        const l = layoutRouting(routing, [], room);
        expect(l.edges).toHaveLength(routing.edges.length);
        for (const e of l.edges) expect(crossed(l, e.d), e.id).toEqual([]);
      }
    }
  );
});

describe('layoutRouting: the room there is', () => {
  it('fits the CRAVE beside its keys on a laptop, with blocks wide enough to read', () => {
    // The room behind the CRAVE's panel at 1440 × 900.
    const l = layoutRouting(crave, [], { w: 880, h: 428 });
    expect(l.width).toBeLessThanOrEqual(880);
    expect(l.height).toBeLessThanOrEqual(428);
    expect(l.blockW).toBeGreaterThanOrEqual(BLOCK_MIN_W);
  });

  it('closes up in a short room rather than running out of it', () => {
    const loose = layoutRouting(modelD, [], { w: 1244, h: 900 });
    const short = layoutRouting(modelD, [], { w: 1244, h: 428 });
    expect(short.height).toBeLessThanOrEqual(428);
    expect(short.blockH).toBeLessThan(loose.blockH);
    // Still tall enough for a name and a value under it.
    expect(short.blockH).toBeGreaterThanOrEqual(39);
  });

  it('is wider than a narrow room, and never narrower than reads', () => {
    const l = layoutRouting(modelD, [], { w: 340, h: 500 });
    expect(l.blockW).toBe(BLOCK_MIN_W);
    expect(l.width).toBeGreaterThan(340);
  });

  it('is the size it is with no room given', () => {
    expect(layoutRouting(modelD)).toMatchObject({ blockW: BLOCK_W, blockH: BLOCK_H });
  });
});

describe('layoutRouting: the rules', () => {
  it('breaks a loop rather than looping forever, and draws the closing edge back', () => {
    const l = layoutRouting(
      small(['a', 'b', 'out'], [edge('1', 'a', 'b'), edge('2', 'b', 'a'), edge('3', 'b', 'out')])
    );
    expect(l.blocks.a.col).toBeLessThan(l.blocks.b.col);
    expect(l.edges.find((e) => e.id === '2')?.back).toBe(true);
    expect(l.edges.find((e) => e.id === '1')?.back).toBe(false);
  });

  it('draws a back link between two audio blocks over the top, and one with the band beneath between the two', () => {
    const l = layoutRouting(
      small(
        ['a', 'b', 'out', 'lfo'],
        [
          edge('1', 'a', 'b'),
          edge('2', 'b', 'out'),
          edge('3', 'out', 'a'),
          edge('4', 'lfo', 'a', 'cv'),
          edge('5', 'b', 'lfo', 'cv'),
        ]
      )
    );
    const ys = (id: string) => points(l.edges.find((e) => e.id === id)?.d ?? '').map((p) => p.y);
    expect(Math.min(...ys('3'))).toBeLessThan(l.blocks.a.y);
    expect(Math.max(...ys('5'))).toBe(l.blocks.lfo.y);
    expect(ys('5')[2]).toBeGreaterThan(l.blocks.a.y + BLOCK_H);
    expect(ys('5')[2]).toBeLessThan(l.blocks.lfo.y);
  });

  it('puts a block beneath that feeds nothing, fed only by a cable, in the first column', () => {
    const l = layoutRouting(small(['a', 'out', 'idle'], [edge('1', 'a', 'out')]), [
      { id: 'cable:0', from: 'idle', to: 'idle' },
    ]);
    expect(l.blocks.idle).toMatchObject({ col: 0, band: 'control' });
  });

  it('ends an audio chain with no way to the output one column left of it, not in its column', () => {
    const l = layoutRouting(
      small(['a', 'out', 'ring', 'carrier'], [edge('1', 'a', 'out'), edge('2', 'carrier', 'ring')])
    );
    expect(l.blocks.ring).toMatchObject({ band: 'audio', col: l.blocks.out.col - 1 });
    expect(l.blocks.carrier.col).toBe(l.blocks.ring.col - 1);
    expect(Math.max(...Object.values(l.blocks).map((b) => b.col))).toBe(l.blocks.out.col);
  });

  it('puts a block that feeds both the output and an audio dead-end left of the dead-end', () => {
    // The VCS3: an oscillator pinned to the output and to the ring modulator, whose output goes nowhere.
    const l = layoutRouting(
      small(['osc', 'ring', 'out'], [edge('1', 'osc', 'out'), edge('2', 'osc', 'ring')])
    );
    expect(l.blocks.ring.col).toBe(l.blocks.out.col - 1);
    expect(l.blocks.osc.col).toBe(l.blocks.ring.col - 1);
    expect(l.edges.some((e) => e.back)).toBe(false);
  });

  it('puts a block no edge or cable joins in the spare grid beneath the rest', () => {
    const l = layoutRouting(
      small(['a', 'out', 'lfo', 'idle'], [edge('1', 'a', 'out'), edge('2', 'lfo', 'a', 'cv')])
    );
    expect(l.blocks.idle).toMatchObject({ col: 0, band: 'spare' });
    expect(l.blocks.idle.y).toBeGreaterThan(l.blocks.lfo.y + BLOCK_H);
    expect(l.height).toBeGreaterThanOrEqual(l.blocks.idle.y + BLOCK_H);
  });

  it('lays a modular with nothing patched out as a grid about twice as wide as it is tall', () => {
    const mods = Array.from({ length: 18 }, (_, k) => `m${k}`);
    const l = layoutRouting(small([...mods, 'out'], []));
    expect(mods.every((m) => l.blocks[m].band === 'spare')).toBe(true);
    const cols = new Set(mods.map((m) => l.blocks[m].col)).size;
    const rows = new Set(mods.map((m) => l.blocks[m].y)).size;
    expect([cols, rows]).toEqual([6, 3]);
    // The routing's order, row by row.
    expect(mods.slice(0, 6).map((m) => l.blocks[m].col)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(l.width).toBeGreaterThanOrEqual(l.blocks.m5.x + BLOCK_W);
  });

  describe('cables placing a routing with no edges', () => {
    const modular = small(['vco', 'vcf', 'vca', 'env', 'kbd', 'lfo', 'out'], []);
    const patch = [
      { id: 'cable:0', from: 'vco', to: 'vcf', signal: 'audio' as const },
      { id: 'cable:1', from: 'vcf', to: 'vca', signal: 'audio' as const },
      { id: 'cable:2', from: 'vca', to: 'out', signal: 'audio' as const },
      { id: 'cable:3', from: 'env', to: 'vca', signal: 'cv' as const },
      { id: 'cable:4', from: 'kbd', to: 'vco', signal: 'cv' as const },
    ];

    it('runs the audio cables left to right on the main line, the control beneath, the rest spare', () => {
      const l = layoutRouting(modular, patch);
      // The keyboard under the oscillator it plays, the envelope under the amplifier it opens.
      expect(l.blocks.kbd).toMatchObject({ band: 'control', col: 0 });
      expect(['vco', 'vcf', 'vca', 'out'].map((b) => l.blocks[b].col)).toEqual([0, 1, 2, 3]);
      expect(['vco', 'vcf', 'vca', 'out'].every((b) => l.blocks[b].band === 'audio')).toBe(true);
      expect(l.blocks.env).toMatchObject({ band: 'control', col: 2 });
      expect(l.blocks.lfo.band).toBe('spare');
      expect(l.cables.map((c) => c.id)).toEqual(patch.map((c) => c.id));
      expect(l.cables.some((c) => c.back)).toBe(false);
    });

    it('changes shape as a cable goes in, and goes back when it comes out', () => {
      const before = layoutRouting(modular, patch);
      const lfo = { id: 'cable:5', from: 'lfo', to: 'vcf', signal: 'cv' as const };
      const after = layoutRouting(modular, [...patch, lfo]);
      expect(before.blocks.lfo.band).toBe('spare');
      expect(after.blocks.lfo).toMatchObject({ band: 'control', col: after.blocks.vcf.col });
      expect(layoutRouting(modular, patch)).toEqual(before);
    });

    it('puts an audio cable between two blocks edges place on the main line', () => {
      // A pin-matrix synth: the oscillator and filter are on control edges only, and pins carry the audio.
      const matrix = small(
        ['kbd', 'osc', 'vcf', 'amp', 'out'],
        [edge('1', 'kbd', 'osc', 'cv'), edge('2', 'kbd', 'vcf', 'cv'), edge('3', 'amp', 'out')]
      );
      const bare = layoutRouting(matrix);
      expect(bare.blocks.osc.band).toBe('control');
      const l = layoutRouting(matrix, [
        { id: 'cable:0', from: 'osc', to: 'vcf', signal: 'audio' },
        { id: 'cable:1', from: 'vcf', to: 'amp', signal: 'audio' },
      ]);
      expect(['osc', 'vcf', 'amp', 'out'].map((b) => l.blocks[b].band)).toEqual(
        Array(4).fill('audio')
      );
      expect(['osc', 'vcf', 'amp', 'out'].map((b) => l.blocks[b].col)).toEqual([0, 1, 2, 3]);
      expect(l.blocks.kbd).toMatchObject({ band: 'control', col: 0 });
    });

    it('never moves a block an edge places for a control cable out of it', () => {
      const fixed = small(['a', 'out', 'util'], [edge('1', 'a', 'out')]);
      const alone = layoutRouting(fixed, [{ id: 'cable:0', from: 'util', to: 'a' }]);
      const both = layoutRouting(fixed, [
        { id: 'cable:0', from: 'util', to: 'a' },
        { id: 'cable:1', from: 'out', to: 'util' },
        { id: 'cable:2', from: 'a', to: 'util' },
      ]);
      expect(both.blocks.a).toEqual(alone.blocks.a);
      expect(both.blocks.out).toEqual(alone.blocks.out);
    });

    it('never moves a sink an edge places for a control cable into it', () => {
      // `att` feeds nothing, so sits right of the LFO that feeds it; a cable in from the later envelope leaves it.
      const fixed = small(
        ['a', 'b', 'out', 'lfo', 'env', 'att'],
        [
          edge('1', 'a', 'b'),
          edge('2', 'b', 'out'),
          edge('3', 'lfo', 'a', 'cv'),
          edge('4', 'env', 'b', 'cv'),
          edge('5', 'lfo', 'att', 'cv'),
        ]
      );
      const bare = layoutRouting(fixed);
      expect(bare.blocks.att.col).toBe(bare.blocks.lfo.col + 1);
      const patched = layoutRouting(fixed, [
        { id: 'cable:0', from: 'env', to: 'att', signal: 'cv' },
      ]);
      expect(patched.blocks.att).toEqual(bare.blocks.att);
    });
  });

  it('puts a block beneath that feeds nothing one column right of what feeds it, so the edge runs forward', () => {
    const l = layoutRouting(
      small(
        ['a', 'out', 'lfo', 'sink'],
        [edge('1', 'a', 'out'), edge('2', 'lfo', 'a', 'cv'), edge('3', 'lfo', 'sink', 'cv')]
      )
    );
    expect(l.blocks.sink.col).toBe(l.blocks.lfo.col + 1);
    expect(l.edges.find((e) => e.id === '3')?.back).toBe(false);
  });

  it('puts a sink fed by a later sink right of it too', () => {
    // `s1` comes first in the routing's order but is fed by `s2`, itself a sink of `lfo`.
    const l = layoutRouting(
      small(
        ['a', 'b', 'out', 's1', 'lfo', 's2'],
        [
          edge('0', 'a', 'b'),
          edge('1', 'b', 'out'),
          edge('2', 'lfo', 'a', 'cv'),
          edge('3', 'lfo', 's2', 'cv'),
          edge('4', 's2', 's1', 'cv'),
          edge('5', 'lfo', 's1', 'cv'),
        ]
      )
    );
    expect(l.blocks.s2.col).toBe(l.blocks.lfo.col + 1);
    expect(l.blocks.s1.col).toBe(l.blocks.s2.col + 1);
    expect(l.edges.some((e) => e.back)).toBe(false);
  });

  it('keeps many back links round the top inside the margin, above the blocks', () => {
    // Eight parts beside each other, each fed back to a source of its own.
    const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const l = layoutRouting(
      small(
        [...many, ...many.map((b) => `${b}2`), 'out'],
        [
          ...many.map((b) => edge(`on-${b}`, b, `${b}2`)),
          ...many.map((b) => edge(`in-${b}`, `${b}2`, 'out')),
          ...many.map((b) => edge(`back-${b}`, `${b}2`, b)),
        ]
      )
    );
    const top = Math.min(...Object.values(l.blocks).map((b) => b.y));
    const lanes = l.edges
      .filter((e) => e.back)
      .map((e) => Math.min(...points(e.d).map((p) => p.y)));
    expect(lanes).toHaveLength(8);
    expect(new Set(lanes).size).toBe(8);
    for (const y of lanes) {
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(top);
    }
  });

  it('gives each back link round the same side a lane of its own', () => {
    const l = layoutRouting(
      small(
        ['a', 'b', 'out'],
        [edge('1', 'a', 'b'), edge('2', 'b', 'out'), edge('3', 'out', 'a'), edge('4', 'b', 'a')]
      )
    );
    const lane = (id: string) =>
      Math.min(...points(l.edges.find((e) => e.id === id)?.d ?? '').map((p) => p.y));
    expect(l.edges.filter((e) => e.back).map((e) => e.id)).toEqual(['3', '4']);
    expect(lane('3')).not.toBe(lane('4'));
    expect(Math.min(lane('3'), lane('4'))).toBeGreaterThanOrEqual(0);
  });

  it('lays out a routing with one band only, and takes a line past a block over the top of it', () => {
    const l = layoutRouting(
      small(['a', 'b', 'out'], [edge('1', 'a', 'b'), edge('2', 'b', 'out'), edge('3', 'a', 'out')])
    );
    expect(Object.values(l.blocks).every((b) => b.band === 'audio')).toBe(true);
    const skip = points(l.edges.find((e) => e.id === '3')?.d ?? '');
    // Past a block in its own band it goes over the top of the row, and down into what it feeds.
    expect(Math.min(...skip.map((p) => p.y))).toBeLessThan(l.blocks.b.y);
    expect(crossed(l, l.edges.find((e) => e.id === '3')?.d ?? '')).toEqual([]);
  });
});
