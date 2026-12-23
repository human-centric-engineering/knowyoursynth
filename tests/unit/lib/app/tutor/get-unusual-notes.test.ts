/**
 * `get_unusual_notes`: the catalogue's "Unusual on…" notes reach the tutor for the synth that is open, as the seed
 * writes them.
 *
 * @see lib/app/tutor/get-unusual-notes.ts · lib/app/catalogue/unusual.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ synthNote: { findMany: vi.fn() } }));
vi.mock('@/lib/db/client', () => ({ prisma: db }));
vi.mock('@/lib/logging', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { logger } from '@/lib/logging';
import { GetUnusualNotesCapability, NOTES_MAX_CHARS } from '@/lib/app/tutor/get-unusual-notes';
import { panelContext, synth } from '@/tests/helpers/tutor';
import { catalogueData, synthRows } from '@/tests/helpers/synth-detail';

const tool = new GetUnusualNotesCapability();
const read = async (id: string) => {
  const result = await tool.execute({}, panelContext(synth(id)));
  return result.data?.text ?? '';
};

beforeEach(() => {
  vi.mocked(logger.error).mockReset();
  db.synthNote.findMany
    .mockReset()
    .mockImplementation(({ where }: { where: { synthId: string; kind: string } }) =>
      Promise.resolve(
        synthRows(where.synthId).noteRows.filter(
          (n) => n.synthId === where.synthId && n.kind === where.kind
        )
      )
    );
});

describe('get_unusual_notes', () => {
  it("gives every one of the Model D's notes, with the ids and names each is about", async () => {
    const text = await read('model-d');
    expect(text).toContain('UNUSUAL ON THE Model D');
    const notes = catalogueData().notes.find((n) => n.synth === 'model-d')?.unusual ?? [];
    expect(notes.length).toBeGreaterThan(30);
    for (const n of notes) {
      const row = text.split('\n').find((line) => line.endsWith(` | ${n.text}`));
      expect(row?.split(' | ')[0].split(', ')).toContain(n.target);
    }
  });

  it('writes a wording shared by several controls once, with all their ids', async () => {
    const notes = catalogueData().notes.find((n) => n.synth === 'model-d')?.unusual ?? [];
    const text = await read('model-d');
    for (const t of new Set(notes.map((n) => n.text))) expect(text.split(t)).toHaveLength(2);
  });

  it('gives the parts in the order the sound passes through them, with their section ids', async () => {
    const text = await read('model-d');
    const parts = text.slice(0, text.indexOf('UNUSUAL'));
    const at = (id: string) => parts.search(new RegExp(`\\| (.*, )?${id}(,|$)`, 'm'));
    expect(at('filter')).toBeGreaterThan(0);
    expect(at('mixer')).toBeGreaterThan(0);
    expect(at('mixer')).toBeLessThan(at('filter'));
  });

  it('fits every seeded synth whole', async () => {
    for (const { synth: id } of catalogueData().notes)
      expect(await read(id), id).not.toContain('left out for length');
  });

  it('says how many it left out when an admin has written more than fit', async () => {
    const targets = synth('model-d').controls.slice(0, 3);
    db.synthNote.findMany.mockResolvedValue(
      targets.map((c, i) => ({
        kind: 'UNUSUAL',
        target: c.id,
        text: String(i).repeat(NOTES_MAX_CHARS / 2),
      }))
    );
    expect(await read('model-d')).toContain('and 2 more, left out for length');
  });

  it('says there are none rather than leaving the tutor to make some up', async () => {
    db.synthNote.findMany.mockResolvedValue([]);
    expect(await read('model-d')).toContain('There are no notes on what is unusual');
  });

  it('leaves out a note on something the synth no longer has', async () => {
    db.synthNote.findMany.mockResolvedValue([
      { kind: 'UNUSUAL', target: 'osc9.wave', text: 'Nine oscillators.' },
    ]);
    expect(await read('model-d')).not.toContain('Nine oscillators.');
    expect(logger.error).toHaveBeenCalled();
  });

  it('refuses a turn with no panel, reading nothing', async () => {
    const result = await tool.execute({}, { userId: 'u', agentId: 'a' });
    expect(result.error?.code).toBe('no_panel');
    expect(db.synthNote.findMany).not.toHaveBeenCalled();
  });
});
