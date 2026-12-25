// Where the routing view draws each block and edge (`SynthRouting`), left to right in the signal's direction.
//
// A small layered layout, hand-rolled rather than a layout library: a routing is a dozen or two blocks in a known
// shape (sources → mixer → filter → amp → out, modulation beneath), and a few rules place them. Pure, so the same
// routing always draws the same and a test can hold it.
//
// Two bands over the same columns, as the `Signal` board draws them (`f-player-drawers` t-462), so the drawing is no
// wider than the longer of the two and its print can be read at its own size:
//
// - **Bands.** A block on an audio edge is in the audio band; the rest (pitch, modulation, contours) are in the band
//   beneath. Each column's audio blocks are centred on the tallest column's, so the main line runs straight.
// - **Columns, audio first.** The audio band is laid out from its own edges alone, "as late as possible": the
//   output is the last column and every other block one column left of the earliest block it feeds (an audio block
//   with no way on, as if it fed the output, so it and what feeds it stay left of the output). Each block beneath
//   goes under the earliest audio block it feeds, a contour under its filter, and left of what it feeds beneath, but
//   never left of what feeds it: the band reads left to right too. A block beneath that feeds nothing goes one column
//   right of what feeds it, or in the first column.
// - **Cables place what the edges leave loose, and audio cables the main line.** A block on none of the routing's
//   edges (every block of a modular, most of a pin-matrix synth, a patch-only utility) is placed by the cables that
//   join it, by the same two rules. An audio cable (`signal`, from the routing's `audioJacks`) places both its ends
//   on the main line, whatever else they are on, since on a pin-matrix synth the main line is pins between blocks
//   that edges also join. Only those synths declare audio jacks, so on a synth whose path is wired a block an edge
//   places never moves for a cable: patching redraws the loose parts and leaves the synth's own path where it was.
// - **Spare blocks.** A loose block no cable joins either sits in a grid beneath the rest, in the routing's order,
//   so a modular with nothing patched is a tray of its modules rather than one tall column.
// - **Links run square, clear of every block.** Between columns there is a gutter, and over, between and under the
//   bands a channel; a link only turns in those. To the next column it crosses the one gutter. Straight up from a
//   contour to what is over it, it goes straight up. Anything else goes out into the gutter, along a channel, and in:
//   by the side the channel is on where nothing stands between, else by the gutter before its target. Audio takes the
//   channel over the top; what joins the bands, or skips a column beneath, the one between; and a link back against
//   the flow beneath (an edge that would close a loop, too) the one under the bottom.
// - **Lines join where they mean the same.** What one block sends out as audio, as control or as gate leaves on one
//   line and branches; audio into one block comes in as one. Every other line, and every cable, has a port and a lane
//   of its own, so none is drawn over another.
import type { RoutingSignal, SynthRouting } from '@/lib/app/synths/contract';
import { reachBack } from '@/lib/app/synths/lib/routing';

/** A block's width with room to spare, and the narrowest its name and its setting can be read at. */
export const BLOCK_W = 176;
export const BLOCK_MIN_W = 120;
/** Its height, and the least where the room is short: two lines of name and a setting, or one of name in a wide one. */
export const BLOCK_H = 52;
const BLOCK_MIN_H = 48;
const WIDE_MIN_H = 39;
/** How wide a block has every name on one line. */
const WIDE = 150;
const ROW_GAP = 12;
const ROW_MIN_GAP = 6;
/** The space between two lanes side by side. */
const LANE = 6;
/** Either side of a gutter's or a channel's lanes, which an arrowhead stands in. */
const LANE_PAD = 13;
/** The least a gutter and the channel between the bands are, with few lanes or none. */
const GUTTER = 30;
const CHANNEL = 34;
/** Room round the drawing. */
const MARGIN = 16;
/** Over and under it, which the page or the panel's rails stand clear of already. */
const MARGIN_Y = 10;

export interface PlacedBlock {
  id: string;
  x: number;
  y: number;
  /** Its column in its band; in the spare grid, its column there. */
  col: number;
  band: 'audio' | 'control' | 'spare';
}

export interface PlacedLink {
  /** The edge's or cable's id. */
  id: string;
  from: string;
  to: string;
  /** An SVG path, square: `M` then `L`s. */
  d: string;
  /** Where it leaves the source and arrives at the target: a cable's jacks are drawn there. */
  start: [number, number];
  end: [number, number];
  /** Which way it comes in, in degrees clockwise from rightward: an arrowhead's turn. */
  turn: 0 | 90 | -90;
  /** It runs against the flow: to its own column, or to one before it. */
  back: boolean;
}

export interface RoutingLayout {
  /** How big its blocks are, by the room there was. */
  blockW: number;
  blockH: number;
  width: number;
  height: number;
  blocks: Record<string, PlacedBlock>;
  /** The routing's edges, in its order. */
  edges: PlacedLink[];
  /** The cables passed in whose ends are both blocks, in their order. */
  cables: PlacedLink[];
}

/** A link to lay out: an edge, or a cable between the blocks of its jacks. */
export interface LinkInput {
  id: string;
  from: string;
  to: string;
  signal?: RoutingSignal;
}

type Link = { id: string; from: string; to: string };

/** `links` grouped by source. */
function outOf(links: Link[]): Map<string, Link[]> {
  const m = new Map<string, Link[]>();
  for (const l of links) {
    const list = m.get(l.from);
    if (list) list.push(l);
    else m.set(l.from, [l]);
  }
  return m;
}

/** The stand-in an audio dead-end feeds while steps are counted: in the output's column, so the dead-end is left of it. */
const DEAD_END = '\0dead-end';

/**
 * Steps from the end over `links` for each of `ids`: 0 for a block that feeds none of them, else one more than the
 * most of what it feeds. A link that would close a loop is skipped, and added to `back`.
 */
function stepsToEnd(ids: string[], links: Link[], back: Set<string>): Map<string, number> {
  const out = outOf(links);
  const steps = new Map<string, number>();
  const open = new Set<string>();
  const visit = (b: string): number => {
    const known = steps.get(b);
    if (known !== undefined) return known;
    open.add(b);
    let s = 0;
    for (const l of out.get(b) ?? []) {
      if (open.has(l.to)) back.add(l.id);
      else s = Math.max(s, visit(l.to) + 1);
    }
    open.delete(b);
    steps.set(b, s);
    return s;
  };
  ids.forEach(visit);
  return steps;
}

/** Longest way to each of `ids` over `links`, from a block nothing feeds. `links` must close no loop. */
function depths(ids: string[], links: Link[]): Map<string, number> {
  return stepsToEnd(
    ids,
    links.map((l) => ({ id: l.id, from: l.to, to: l.from })),
    new Set()
  );
}

/** Stretches of a gutter or a channel, each in the first lane it overlaps nothing in: how many lanes, and which. */
function lanesFor(stretches: Map<string, [number, number]>): {
  n: number;
  of: Map<string, number>;
} {
  const lanes: [number, number][][] = [];
  const of = new Map<string, number>();
  const sorted = [...stretches].sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]);
  for (const [key, [lo, hi]] of sorted) {
    let k = lanes.findIndex((l) => l.every(([a, b]) => hi < a || lo > b));
    if (k < 0) k = lanes.push([]) - 1;
    lanes[k].push([lo, hi]);
    of.set(key, k);
  }
  return { n: lanes.length, of };
}

/** Adds a stretch under its key, or takes the one there out to it. */
function stretch(m: Map<string, [number, number]>, key: string, a: number, b: number) {
  const was = m.get(key);
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  m.set(key, was ? [Math.min(was[0], lo), Math.max(was[1], hi)] : [lo, hi]);
}

type Channel = 'top' | 'mid' | 'bottom';

/**
 * Lays `routing` out, with `cables` (between blocks) drawn over it, placing the blocks no edge places. With `room` its
 * blocks are as wide as fit in it, between the narrowest they can be read at and `BLOCK_W`, and the bands stand apart
 * where it is tall. It may still be bigger than the room, which the view scrolls.
 */
export function layoutRouting(
  routing: SynthRouting,
  cables: LinkInput[] = [],
  room: { w: number; h: number } | null = null
): RoutingLayout {
  const ids = routing.blocks.map((b) => b.id);
  const known = new Set(ids);
  const drawn = cables.filter((c) => known.has(c.from) && known.has(c.to));
  const edged = new Set(routing.edges.flatMap((e) => [e.from, e.to]));
  edged.add(routing.out);
  const cabled = new Set(drawn.flatMap((c) => [c.from, c.to]));
  const spareIds = ids.filter((id) => !edged.has(id) && !cabled.has(id));
  // What places a block: the edges, the audio cables, and the control cables out of a loose block. A control cable
  // out of a block an edge places only feeds the sink pass below, so it can move the loose block it reaches but
  // never its source.
  const placing: LinkInput[] = [
    ...routing.edges,
    ...drawn.filter((c) => (c.signal === 'audio' || !edged.has(c.from)) && c.from !== c.to),
  ];
  // What moves a sink: every link into it, except that a block an edge places moves only for edges and audio cables.
  const feeding = [...routing.edges, ...drawn.filter((c) => c.from !== c.to)];
  const edgeFeeding = [
    ...routing.edges,
    ...drawn.filter((c) => c.signal === 'audio' && c.from !== c.to),
  ];

  const audio = new Set(
    [...routing.edges, ...drawn].filter((e) => e.signal === 'audio').flatMap((e) => [e.from, e.to])
  );
  audio.add(routing.out);
  const banded = ids.filter((id) => edged.has(id) || cabled.has(id));
  const audioIds = banded.filter((id) => audio.has(id));
  const controlIds = banded.filter((id) => !audio.has(id));

  // Columns, relative to the output at 0: the audio band from its own links, then the band beneath.
  const back = new Set(placing.filter((e) => e.from === routing.out).map((e) => e.id));
  const mainLine = placing.filter((e) => audio.has(e.from) && audio.has(e.to) && !back.has(e.id));
  // An audio block with no way on along the band (the Syntrx's ring modulator, whose output is a pin; a filter not
  // yet patched on) is counted as feeding a stand-in in the output's column, so it ends one column left of the output
  // rather than in its column, where it would read as feeding it, and whatever feeds it lands left of it.
  const toOut = reachBack(
    routing.out,
    mainLine.map((l): [string, string] => [l.from, l.to])
  );
  const leaves = new Set(mainLine.map((l) => l.from));
  const deadEnds = audioIds
    .filter((id) => !toOut.has(id) && !leaves.has(id))
    .map((id) => ({ id: `${DEAD_END}:${id}`, from: id, to: DEAD_END }));
  const audioSteps = stepsToEnd(audioIds, [...mainLine, ...deadEnds], back);

  // The band beneath, over the same columns. How far left each may stand is what feeds it (`depth`), and how far right,
  // what it feeds: under the earliest audio block, or left of the earliest beneath.
  const under = placing.filter(
    (e) => !audio.has(e.from) && !audio.has(e.to) && e.from !== e.to && !back.has(e.id)
  );
  const underSteps = stepsToEnd(controlIds, under, back);
  // A cable from a loose block leaves one an edge places where it is, so it does not count towards how deep that is.
  const wired = new Set(routing.edges.map((e) => e.id));
  const depth = depths(
    controlIds,
    under.filter((e) => !back.has(e.id) && (wired.has(e.id) || !edged.has(e.to)))
  );
  const audioCount = Math.max(0, ...audioIds.map((id) => (audioSteps.get(id) ?? 0) + 1));
  const ncols = Math.max(1, audioCount, ...controlIds.map((id) => (depth.get(id) ?? 0) + 1));
  const col = new Map<string, number>(
    audioIds.map((id) => [id, ncols - 1 - (audioSteps.get(id) ?? 0)])
  );
  const fromControl = outOf(placing.filter((e) => !audio.has(e.from) && !back.has(e.id)));
  const byStep = [...controlIds].sort(
    (a, b) => (underSteps.get(a) ?? 0) - (underSteps.get(b) ?? 0)
  );
  for (const id of byStep) {
    const least = depth.get(id) ?? 0;
    const feeds = (fromControl.get(id) ?? []).flatMap((l) => {
      const c = l.to === id ? undefined : col.get(l.to);
      return c === undefined ? [] : [audio.has(l.to) ? c : c - 1];
    });
    // One that feeds nothing waits for what feeds it to be placed.
    if (feeds.length) col.set(id, Math.max(least, Math.min(...feeds)));
  }
  // A block beneath that feeds nothing (a sink, or one whose only way out is a cable) goes one column right of the
  // latest block that feeds it, so that edge runs forward; with nothing feeding it either, the first column.
  // Settled together, since a sink can feed another: each pass moves a sink right of every feeder placed so far,
  // and a loop between sinks stops after as many passes as there are sinks.
  const sinks = controlIds.filter((id) => !col.has(id));
  for (let pass = 0, moved = true; moved && pass <= sinks.length; pass++) {
    moved = false;
    for (const id of sinks) {
      const after = (edged.has(id) ? edgeFeeding : feeding)
        .filter((e) => e.to === id && e.from !== id && !back.has(e.id) && col.has(e.from))
        .map((e) => (col.get(e.from) ?? 0) + 1);
      const to = Math.min(ncols - 1, Math.max(...after));
      if (after.length && to !== col.get(id)) {
        col.set(id, to);
        moved = true;
      }
    }
  }
  const colOf = (id: string) => col.get(id) ?? 0;

  // Each column's blocks, per band, in the routing's order, but one that feeds what is right over it stands at the top.
  const stack = (band: string[]) =>
    Array.from({ length: ncols }, (_, c) => band.filter((id) => colOf(id) === c));
  const audioCols = stack(audioIds);
  const lowest = new Set(audioCols.flatMap((c) => c.slice(-1)));
  const risers = new Set(
    [...routing.edges, ...drawn]
      .filter((l) => lowest.has(l.to) && !audio.has(l.from) && colOf(l.from) === colOf(l.to))
      .map((l) => l.from)
  );
  const controlCols = stack(controlIds).map((c) => [
    ...c.filter((id) => risers.has(id)),
    ...c.filter((id) => !risers.has(id)),
  ]);
  const topmost = new Set(audioCols.flatMap((c) => c.slice(0, 1)));
  const upmost = new Set(controlCols.flatMap((c) => c.slice(0, 1)));
  const downmost = new Set(controlCols.flatMap((c) => c.slice(-1)));
  const audioRows = Math.max(0, ...audioCols.map((c) => c.length));
  const controlRows = Math.max(0, ...controlCols.map((c) => c.length));

  // Each link: which way it runs, the line it leaves on (`trunk`), and the one it comes in on (`into`).
  const links = [...routing.edges, ...drawn].map((l, i) => {
    const [cf, ct] = [colOf(l.from), colOf(l.to)];
    const [af, at] = [audio.has(l.from), audio.has(l.to)];
    const cable = i >= routing.edges.length;
    const up = !af && at && cf === ct && upmost.has(l.from) && lowest.has(l.to);
    const side = ct === cf + 1;
    const channel: Channel | null =
      up || side ? null : af && at ? 'top' : af !== at || ct > cf ? 'mid' : 'bottom';
    const open =
      channel === 'top'
        ? topmost.has(l.to)
        : channel === 'bottom'
          ? downmost.has(l.to)
          : channel === 'mid' && (at ? lowest : upmost).has(l.to);
    return {
      id: l.id,
      from: l.from,
      to: l.to,
      cf,
      ct,
      up,
      channel,
      /** In by the side the channel is on, rather than the left. */
      open,
      trunk: cable ? `#${i}` : `${l.from}|${l.signal ?? 'cv'}`,
      into: !cable && l.signal === 'audio' ? `${l.to}|audio` : `#${i}`,
    };
  });
  type Run = (typeof links)[number];
  // The gutter lane a link to the next column turns in: audio into one block on one line, the rest by what sends it.
  const turn = (l: Run) => (l.into.startsWith('#') ? `out:${l.trunk}` : `in:${l.into}`);

  // The spare grid: as wide as the bands, or wider when there are many (about twice as wide as it is tall).
  const spareGrid = (blockW: number) => {
    if (!spareIds.length) return { cols: 0, rows: 0 };
    const fit = room ? Math.floor((room.w - 2 * MARGIN + ROW_GAP) / (blockW + ROW_GAP)) : Infinity;
    const want = Math.max(ncols, Math.ceil(Math.sqrt(2 * spareIds.length)));
    const cols = Math.max(1, Math.min(spareIds.length, want, fit));
    return { cols, rows: Math.ceil(spareIds.length / cols) };
  };

  /** Everything's place, for gutters and channels of a size. Drawn once to see which lanes are needed, and again. */
  const draw = (size: {
    gutters: number[];
    channels: Record<Channel, number>;
    blockW: number;
    blockH: number;
    rowGap: number;
  }) => {
    const { gutters, channels, blockW, blockH, rowGap } = size;
    const rowH = blockH + rowGap;
    const gutterX = (g: number) =>
      MARGIN + gutters.slice(0, g).reduce((t, w) => t + w, 0) + g * blockW;
    const xOf = (c: number) => gutterX(c) + gutters[c];
    const audioTop = MARGIN_Y + channels.top;
    const audioEnd = audioTop + (audioRows ? audioRows * rowH - rowGap : 0);
    const controlTop = audioEnd + (controlRows ? channels.mid : 0);
    const controlEnd = controlTop + (controlRows ? controlRows * rowH - rowGap : 0);
    const channelY = { top: MARGIN_Y, mid: audioEnd, bottom: controlEnd };
    const bandsEnd = controlEnd + channels.bottom;
    const spare = spareGrid(blockW);
    const spareTop = bandsEnd + 2 * ROW_GAP;
    const height =
      (spare.rows ? spareTop + spare.rows * (blockH + ROW_GAP) - ROW_GAP : bandsEnd) + MARGIN_Y;

    const blocks: Record<string, PlacedBlock> = {};
    audioCols.forEach((list, c) => {
      const offset = ((audioRows - list.length) * rowH) / 2;
      list.forEach((id, r) => {
        blocks[id] = { id, col: c, band: 'audio', x: xOf(c), y: audioTop + offset + r * rowH };
      });
    });
    controlCols.forEach((list, c) =>
      list.forEach((id, r) => {
        blocks[id] = { id, col: c, band: 'control', x: xOf(c), y: controlTop + r * rowH };
      })
    );
    spareIds.forEach((id, k) => {
      const c = k % spare.cols;
      blocks[id] = {
        id,
        col: c,
        band: 'spare',
        x: MARGIN + c * (blockW + ROW_GAP),
        y: spareTop + Math.floor(k / spare.cols) * (blockH + ROW_GAP),
      };
    });
    const width = Math.max(
      gutterX(ncols) + gutters[ncols] + MARGIN,
      spare.cols * (blockW + ROW_GAP) - ROW_GAP + 2 * MARGIN
    );

    // Ports: what leaves and what comes in spread down a block's sides, in the order of the far end's height, and along
    // its top or its foot in the order of the far end's column.
    const port = new Map<string, number>();
    const spread = (
      group: string,
      items: { key: string; by: number }[],
      from: number,
      length: number,
      main?: { key: string; by: number }
    ) => {
      const nearest = new Map<string, number>();
      for (const { key, by } of items) nearest.set(key, Math.min(by, nearest.get(key) ?? Infinity));
      const order = [...nearest].sort((a, b) => a[1] - b[1]);
      const along = (part: typeof order, start: number, long: number) =>
        part.forEach(([key], k) =>
          port.set(`${group}:${key}`, start + (long * (k + 1)) / (part.length + 1))
        );
      if (!main || !nearest.has(main.key)) return along(order, from, length);
      // The sound goes through the middle of a block, so the main line is one straight line; the rest go either side.
      const rest = order.filter(([key]) => key !== main.key);
      const half = length / 2;
      port.set(`${group}:${main.key}`, from + half);
      along(
        rest.filter(([, by]) => by < main.by),
        from,
        half
      );
      along(
        rest.filter(([, by]) => by >= main.by),
        from + half,
        half
      );
    };
    const rise = (l: Run, end: string) =>
      l.channel ? { top: -1e4, mid: audio.has(end) ? 1e4 : -1e4, bottom: 1e4 }[l.channel] : 0;
    for (const { id, x, y, col: c, band } of Object.values(blocks)) {
      if (band === 'spare') continue;
      const out = links.filter((l) => l.from === id && !l.up);
      spread(
        `${id}>`,
        out.map((l) => ({ key: l.trunk, by: rise(l, id) || blocks[l.to].y })),
        y,
        blockH,
        { key: `${id}|audio`, by: y }
      );
      const into = links.filter((l) => l.to === id && !l.up && !l.open);
      spread(
        `>${id}`,
        into.map((l) => ({ key: l.into, by: rise(l, id) || blocks[l.from].y })),
        y,
        blockH,
        { key: `${id}|audio`, by: y }
      );
      // Over the top of the audio band and under the foot of the one beneath, one block's own; between them, the two
      // that face each other share the width, so that a line up from one meets nothing coming in to the other.
      for (const channel of ['top', 'bottom'] as const) {
        const open = links.filter((l) => l.to === id && l.open && l.channel === channel);
        spread(
          `${channel}${c}`,
          open.map((l) => ({ key: l.into, by: l.cf })),
          x,
          blockW
        );
      }
    }
    for (let c = 0; c < ncols; c++)
      spread(
        `mid${c}`,
        links
          .filter((l) => l.ct === c && (l.up || (l.open && l.channel === 'mid')))
          .map((l) => ({ key: l.into, by: l.up ? c : l.cf })),
        xOf(c),
        blockW
      );

    // Rows stand level, so a line leaving one block and one coming in to the next column could run on top of each other
    // across the gutter. What comes in moves aside, unless it is that very line, going straight over.
    for (let c = 0; c < ncols; c++) {
      const out = links.filter((l) => l.cf === c && !l.up);
      const into = links.filter((l) => l.ct === c + 1 && !l.up && !l.open);
      for (const l of into) {
        const key = `>${l.to}:${l.into}`;
        const at = port.get(key) ?? 0;
        const clashes = (y: number) =>
          out.some(
            (o) =>
              Math.abs((port.get(`${o.from}>:${o.trunk}`) ?? 0) - y) < 2 &&
              !into.some((m) => m.to === l.to && m.into === l.into && m.trunk === o.trunk)
          ) ||
          into.some(
            (m) =>
              m.to === l.to &&
              m.into !== l.into &&
              Math.abs((port.get(`>${m.to}:${m.into}`) ?? 0) - y) < 2
          );
        const aside = [0, 5, -5, 8, -8, 11, -11].find(
          (d) => Math.abs(at + d - blocks[l.to].y - blockH / 2) < blockH / 2 - 3 && !clashes(at + d)
        );
        if (aside) port.set(key, at + aside);
      }
    }

    const ends = (l: Run) => {
      const [f, t] = [blocks[l.from], blocks[l.to]];
      if (l.up) {
        const x = port.get(`mid${l.ct}:${l.into}`) ?? f.x + blockW / 2;
        return { sx: x, sy: f.y, tx: x, ty: t.y + blockH };
      }
      const sx = f.x + blockW;
      const sy = port.get(`${l.from}>:${l.trunk}`) ?? f.y + blockH / 2;
      if (!l.open || !l.channel)
        return { sx, sy, tx: t.x, ty: port.get(`>${l.to}:${l.into}`) ?? t.y + blockH / 2 };
      const above = l.channel === 'top' || (l.channel === 'mid' && !audio.has(l.to));
      return {
        sx,
        sy,
        tx: port.get(`${l.channel}${l.ct}:${l.into}`) ?? t.x + blockW / 2,
        ty: above ? t.y : t.y + blockH,
      };
    };
    return { blocks, width, height, gutterX, channelY, ends };
  };

  // Drawn once with room for one lane everywhere, to see what runs beside what; then with as many as that takes.
  const rough = draw({
    gutters: Array<number>(ncols + 1).fill(GUTTER),
    channels: { top: CHANNEL, mid: CHANNEL, bottom: CHANNEL },
    blockW: BLOCK_MIN_W,
    blockH: BLOCK_H,
    rowGap: ROW_GAP,
  });
  const inGutter = Array.from({ length: ncols + 1 }, () => new Map<string, [number, number]>());
  const inChannel: Record<Channel, Map<string, [number, number]>> = {
    top: new Map(),
    mid: new Map(),
    bottom: new Map(),
  };
  for (const l of links) {
    if (l.up) continue;
    const { sy, ty } = rough.ends(l);
    if (!l.channel) {
      stretch(inGutter[l.cf + 1], turn(l), sy, ty);
      continue;
    }
    const y = rough.channelY[l.channel] + CHANNEL / 2;
    stretch(inGutter[l.cf + 1], `out:${l.trunk}`, sy, y);
    if (!l.open) stretch(inGutter[l.ct], `along:${l.trunk}`, y, ty);
    // In half columns: a gutter is before its column.
    stretch(inChannel[l.channel], l.trunk, l.cf + 1, l.open ? l.ct + 0.5 : l.ct);
  }
  const gutterLanes = inGutter.map(lanesFor);
  const channelLanes = {
    top: lanesFor(inChannel.top),
    mid: lanesFor(inChannel.mid),
    bottom: lanesFor(inChannel.bottom),
  };
  const roomFor = (n: number, least: number) => Math.max(least, 2 * LANE_PAD + (n - 1) * LANE);
  // The outermost gutters are there only when something turns in them.
  const gutters = gutterLanes.map(({ n }, g) =>
    g === 0 || g === ncols ? (n ? roomFor(n, 0) : 0) : roomFor(n, GUTTER)
  );
  const free = room
    ? Math.floor((room.w - 2 * MARGIN - gutters.reduce((t, w) => t + w, 0)) / ncols)
    : BLOCK_W;
  const blockW = Math.min(BLOCK_W, Math.max(BLOCK_MIN_W, free));
  // How tall it all is, from as it stands with room (`by` 0) to closed up as far as it reads (1).
  const tall = (by: number) => {
    const from = (loose: number, close: number) => loose + by * (close - loose);
    const lane = from(LANE, LANE - 2);
    const channel = (n: number, least = 0) =>
      Math.max(least, n ? 2 * from(LANE_PAD, LANE_PAD - 3) + (n - 1) * lane : 0);
    return {
      lane,
      blockH: from(BLOCK_H, blockW >= WIDE ? WIDE_MIN_H : BLOCK_MIN_H),
      rowGap: from(ROW_GAP, ROW_MIN_GAP),
      channels: {
        top: channel(channelLanes.top.n),
        mid:
          audioRows && controlRows ? channel(channelLanes.mid.n, from(CHANNEL, CHANNEL - 10)) : 0,
        bottom: channel(channelLanes.bottom.n),
      },
    };
  };
  let size = { gutters, blockW, ...tall(0) };
  let final = draw(size);
  const slack = room ? room.h - final.height : 0;
  if (slack > 0) {
    // A tall room: the rows stand a little further apart, then the bands.
    const gaps = Math.max(0, audioRows - 1) + Math.max(0, controlRows - 1);
    const more = gaps ? Math.min(10, slack / (2 * gaps)) : 0;
    const mid = size.channels.mid && size.channels.mid + Math.min(56, slack - more * gaps);
    size = { ...size, rowGap: size.rowGap + more, channels: { ...size.channels, mid } };
    final = draw(size);
  } else if (slack < 0) {
    // A short one: it closes up, by as much as brings it all in, or as far as it can.
    const closed = draw({ ...size, ...tall(1) }).height;
    size = { ...size, ...tall(Math.min(1, -slack / Math.max(1, final.height - closed))) };
    final = draw(size);
  }
  const { channels, blockH } = size;
  const { blocks, gutterX, channelY } = final;

  const laneX = (g: number, key: string) => {
    const { n, of } = gutterLanes[g];
    const middle = gutterX(g) + gutters[g] / 2;
    return middle + ((of.get(key) ?? 0) - (n - 1) / 2) * LANE;
  };
  const laneY = (channel: Channel, key: string) => {
    const { n, of } = channelLanes[channel];
    const middle = channelY[channel] + channels[channel] / 2;
    return middle + ((of.get(key) ?? 0) - (n - 1) / 2) * size.lane;
  };
  const placed = links.map((l): PlacedLink => {
    const { sx, sy, tx, ty } = final.ends(l);
    const way: [number, number][] = [[sx, sy]];
    if (!l.up && !l.channel && Math.abs(sy - ty) > 0.5) {
      const x = laneX(l.cf + 1, turn(l));
      way.push([x, sy], [x, ty]);
    } else if (l.channel) {
      const x = laneX(l.cf + 1, `out:${l.trunk}`);
      const y = laneY(l.channel, l.trunk);
      const x2 = l.open ? tx : laneX(l.ct, `along:${l.trunk}`);
      way.push([x, sy], [x, y], [x2, y]);
      if (!l.open) way.push([x2, ty]);
    }
    way.push([tx, ty]);
    const round = (n: number) => Math.round(n * 10) / 10;
    return {
      id: l.id,
      from: l.from,
      to: l.to,
      d: way.map(([x, y], k) => `${k ? 'L' : 'M'}${round(x)},${round(y)}`).join(' '),
      start: [round(sx), round(sy)],
      end: [round(tx), round(ty)],
      turn: l.up || l.open ? (ty > blocks[l.to].y ? -90 : 90) : 0,
      back: l.ct <= l.cf && !l.up,
    };
  });
  return {
    blockW,
    blockH,
    width: final.width,
    height: final.height,
    blocks,
    edges: placed.slice(0, routing.edges.length),
    cables: placed.slice(routing.edges.length),
  };
}
