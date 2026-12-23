/**
 * `choose_drums` (t-441): the listed beats and nothing else, what it says it set, and the app's own match for the tutor
 * to start from.
 *
 * @see lib/app/tutor/choose-drums.ts
 */
import { describe, expect, it } from 'vitest';
import { DRUM_BEAT_IDS, drumBeat, drumStyleFor } from '@/lib/app/sequencer/drums';
import { ChooseDrumsCapability } from '@/lib/app/tutor/choose-drums';
import type { PageState } from '@/lib/app/tutor/page-state';
import { panelContext, synth, testPage, testPattern } from '@/tests/helpers/tutor';

const tool = new ChooseDrumsCapability();
const choose = (args: unknown, page?: PageState) =>
  tool.execute(
    tool.validate(args),
    panelContext(synth('model-d'), { pattern: testPattern(), page })
  );
const matching = (beat: (typeof DRUM_BEAT_IDS)[number] | null) =>
  testPage({
    backing: { drums: 'off', metronome: false, countIn: false, match: { beat, by: 'style' } },
  });

describe('choose_drums', () => {
  it('takes each of the sixteen beats, Match and off, and no other', async () => {
    expect(DRUM_BEAT_IDS).toHaveLength(16);
    for (const drums of [...DRUM_BEAT_IDS, 'auto', 'off'])
      expect((await choose({ drums })).data?.set).toEqual({ drums });
    for (const drums of ['polka', 'Match', 3, null])
      expect(() => tool.validate({ drums })).toThrow();
    expect(() => tool.validate({ pattern: [1, 0] })).toThrow();
  });

  it('sets only what is named', async () => {
    expect((await choose({ metronome: true, countIn: false })).data?.set).toEqual({
      metronome: true,
      countIn: false,
    });
  });

  it('looks the match up without setting anything: by style, by the page’s own, or by tempo', async () => {
    const byStyle = await choose({ style: 'dub techno' });
    const beat = drumStyleFor('dub techno', 100, 50).beat;
    expect(beat).not.toBeNull();
    expect(byStyle.data).toMatchObject({
      set: {},
      match: { beat, by: 'style', suits: beat && drumBeat(beat).styles },
      note: 'Nothing was set.',
    });
    expect((await choose({}, matching('electro'))).data?.match.beat).toBe('electro');
    expect((await choose({})).data?.match).toMatchObject(drumStyleFor(null, 100, 50));
  });

  it('says when the drums will not be heard', async () => {
    expect((await choose({ drums: 'electro' }, testPage())).data?.note).toContain(
      'once the pattern plays'
    );
    expect((await choose({ drums: 'electro' }, testPage({ playing: true }))).data?.note).toBe(
      'Set now.'
    );
    expect((await choose({ drums: 'auto' }, matching(null))).data?.note).toContain('no beat');
  });

  it('says when Match goes by the pattern and not by the style given', async () => {
    const other = DRUM_BEAT_IDS.find((b) => b !== drumStyleFor('dub techno', 100, 50).beat);
    const result = await choose({ drums: 'auto', style: 'dub techno' }, matching(other ?? null));
    expect(result.data?.note).toContain(`picks ${other}`);
  });
});
