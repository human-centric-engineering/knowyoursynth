import { drawHeroPanel } from '@/components/app/marketing/hero-panel';
import type { LessonControl } from '@/components/app/learn/panel-crop';
import { getListedSynthDesign } from '@/lib/app/catalogue/read';
import { NAMED_CONTROLS } from '@/lib/app/learn/model-d';
import { logger } from '@/lib/logging';
import type { AppSynthDef } from '@/lib/app/synths/defs';

/**
 * What the lesson page needs of a synth's panel (`f-learn` t-375), drawn on the server: the panel's SVG markup (the
 * home page's drawing, kept per synth) and the few controls the close-ups mark. Only those controls go to the browser,
 * not the whole definition.
 */

export interface LessonPanel {
  /** The panel's drawing without its outer `<svg>`, in panel view units; empty when it could not be drawn. */
  svg: string;
  controls: LessonControl[];
}

/** The markup inside the outer `<svg>…</svg>`. */
function innerSvg(svg: string): string {
  const start = svg.indexOf('>');
  const end = svg.lastIndexOf('</svg>');
  return start >= 0 && end > start ? svg.slice(start + 1, end) : '';
}

/**
 * A synth the catalogue does not list is drawn neutral: its maker’s marks are shown only where approved. So is one whose
 * design could not be read (logged): the lesson needs nothing else from the tables, so it is still served.
 */
export async function lessonPanel(def: AppSynthDef): Promise<LessonPanel> {
  const design =
    (await getListedSynthDesign(def.id).catch((err: unknown) => {
      logger.error('Sound design lesson: the panel design could not be read, drawn neutral', err, {
        synthId: def.id,
      });
      return null;
    })) ?? 'neutral';
  const drawn = await drawHeroPanel(def, design, 'Sound design lesson');
  const named = new Set(NAMED_CONTROLS);
  const controls: LessonControl[] = def.controls
    .filter((c) => named.has(c.id))
    .map((c) => ({
      id: c.id,
      x: c.x,
      y: c.y,
      r: c.type === 'knob' ? c.r : null,
      module: c.module,
      label: c.label ?? c.id,
      options:
        c.kind === 'enum'
          ? c.options.flatMap((o) => (o.a === undefined ? [] : [{ v: String(o.v), a: o.a }]))
          : null,
    }));
  return { svg: drawn ? innerSvg(drawn.svg) : '', controls };
}
