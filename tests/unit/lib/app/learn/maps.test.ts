/**
 * The lesson maps (`f-learn` t-376, t-377): every map fits its synth, a map that names a control the synth does not
 * have fails, Part 2's ideas are required of every map, and the Model D's sounds read back as the approved mock-up's
 * settings.
 *
 * @see lib/app/learn/map-guard.ts
 * @see lib/app/learn/maps/index.ts
 */
import { describe, expect, it } from 'vitest';

import { CHECKLIST, SOUND_IDS, type LessonSettings, type SoundId } from '@/lib/app/learn/lesson';
import { fromPanel, soundPanel, type LessonMap } from '@/lib/app/learn/lesson-map';
import { mapProblems } from '@/lib/app/learn/map-guard';
import { FIRST_LESSON_SYNTH, LESSON_MAPS, lessonMap } from '@/lib/app/learn/maps';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
import { getSynthDef } from '@/lib/app/synths/defs';
import { LOADABLE_SYNTH_IDS } from '@/lib/app/synths/defs/load';

const modelD = getSynthDef('model-d');

describe('every lesson map', () => {
  it.each(LESSON_MAPS.map((m) => [m.synthId, m] as const))(
    '%s fits its synth, and its browser loader exists',
    (id, map) => {
      const def = getSynthDef(id);
      expect(def).toBeTruthy();
      if (!def) return;
      expect(mapProblems(map, def, def.maker)).toEqual([]);
      expect(LOADABLE_SYNTH_IDS).toContain(id);
    }
  );

  it('opens on the first map, and finds a map by synth', () => {
    expect(FIRST_LESSON_SYNTH).toBe(LESSON_MAPS[0].synthId);
    expect(lessonMap('model-d')).toBe(modelDMap);
    expect(lessonMap('no-such-synth')).toBeNull();
  });
});

describe('the guard', () => {
  if (!modelD) throw new Error('no Model D');
  const broken = (change: (m: LessonMap) => LessonMap) =>
    mapProblems(change(modelDMap), modelD, 'Behringer');

  it('fails a map that names a control the synth does not have', () => {
    const problems = broken((m) => ({
      ...m,
      knobs: { ...m.knobs, cutoff: { control: 'filter.cutof', at: [-5, 5] } },
    }));
    expect(problems).toContain('cutoff: model-d has no control filter.cutof');
  });

  it('fails an option, a range, an area or a sound the synth cannot hold', () => {
    expect(
      broken((m) => ({
        ...m,
        wave: { ...m.wave, options: { ...m.wave.options, saw: 'sawtooth' } },
      }))
    ).toContain('wave: osc1.wave has no option sawtooth (for saw)');
    expect(
      broken((m) => ({
        ...m,
        knobs: { ...m.knobs, emphasis: { control: 'filter.emphasis', at: [0, 12] } },
      }))
    ).toContain("emphasis: 0…12 is outside filter.emphasis's 0…10");
    expect(
      broken((m) => ({
        ...m,
        crops: { ...m.crops, filter: { ...m.crops.filter, areas: ['filters'] } },
      }))
    ).toEqual(expect.arrayContaining(['close-up filter: model-d has no area filters']));
    expect(
      broken((m) => ({
        ...m,
        sounds: { ...m.sounds, bass: { ...m.sounds.bass, 'filter.cutoff': 9 } },
      })).some((p) => p.startsWith('sound bass:'))
    ).toBe(true);
  });

  it('fails a checklist step with no place, or none the close-ups show', () => {
    const { octave: _gone, ...where } = modelDMap.where;
    expect(broken((m) => ({ ...m, where }))).toContain('checklist octave: no place on the panel');
    expect(
      broken((m) => ({
        ...m,
        crops: { ...m.crops, oscbank: { ...m.crops.oscbank, settings: [] } },
      }))
    ).toEqual(
      expect.arrayContaining([
        'checklist octave: no close-up shows osc1.range, so "Show me" has nowhere to go',
      ])
    );
    expect(CHECKLIST.map((s) => s.id).sort()).toEqual(Object.keys(modelDMap.where).sort());
  });

  it('requires Part 2’s ideas: the knobs, key tracking and a route the synth can hold', () => {
    expect(
      broken((m) => ({ ...m, more: { ...m.more, glide: { control: 'ctl.glyde', at: [0, 10] } } }))
    ).toContain('glide: model-d has no control ctl.glyde');
    expect(
      broken((m) => ({ ...m, more: { ...m.more, noise: { control: 'mix.noiseOn', at: [0, 10] } } }))
    ).toContain('noise: mix.noiseOn is not a turning control');
    expect(broken((m) => ({ ...m, more: { ...m.more, keyTrack: [] } }))).toContain(
      'keyTrack: no switch makes the cutoff follow the keys'
    );
    expect(
      broken((m) => ({
        ...m,
        more: { ...m.more, lfoRoute: { ...m.more.lfoRoute, 'mod.srcB': 'lfo2' } },
      }))
    ).toContain('lfoRoute: lfo2 is not a value of mod.srcB');
    expect(broken((m) => ({ ...m, more: { ...m.more, lfoRoute: { 'mod.route': 1 } } }))).toContain(
      'lfoRoute: model-d has no control mod.route'
    );
  });

  it('checks Part 2’s close-ups, but only Part 1’s count for "Show me"', () => {
    expect(
      broken((m) => ({
        ...m,
        crops: { ...m.crops, voice: { ...m.crops.voice, areas: ['filtre'] } },
      }))
    ).toEqual(expect.arrayContaining(['close-up voice: model-d has no area filtre']));
    // The mixer close-up shows RANGE too, but it is on Part 2's page, where "Show me" cannot go.
    expect(
      broken((m) => ({
        ...m,
        crops: {
          ...m.crops,
          oscbank: { ...m.crops.oscbank, settings: [] },
          mixer: { ...m.crops.mixer, settings: ['range'] },
        },
      }))
    ).toEqual(
      expect.arrayContaining([
        'checklist octave: no close-up shows osc1.range, so "Show me" has nowhere to go',
      ])
    );
  });

  it('fails a synth whose maker the lesson has no words for', () => {
    // Under another id: the Model D itself borrows Moog's words whoever makes it (`PANEL_WORDS`).
    const other = { ...modelD, id: 'other' };
    expect(mapProblems(modelDMap, other, 'Nobody')).toContain(
      "the lesson has no maker's words for Nobody"
    );
  });
});

describe('the Model D’s sounds', () => {
  // The approved mock-up's settings (`learn-approaching-sound-design-mock-up`).
  const MOCK_UP: Record<SoundId, Partial<LessonSettings>> = {
    bass: {
      wave: 'saw',
      range: '16',
      cutoff: -1.6,
      emphasis: 2,
      amount: 4,
      filterDecay: 4.5,
      filterSustain: 3,
      loudDecay: 4,
      loudSustain: 10,
      loudRelease: true,
    },
    acid: {
      wave: 'sq',
      range: '8',
      cutoff: -2.2,
      emphasis: 8.6,
      amount: 7,
      filterDecay: 3.2,
      filterSustain: 0,
      loudSustain: 8,
      loudRelease: false,
    },
    pluck: {
      wave: 'saw',
      range: '4',
      cutoff: -1,
      emphasis: 3,
      amount: 6,
      filterDecay: 3,
      loudDecay: 4.2,
      loudSustain: 0,
    },
    pad: {
      wave: 'shark',
      cutoff: -0.4,
      emphasis: 1.5,
      amount: 3,
      filterAttack: 7.2,
      loudAttack: 7.6,
      loudDecay: 7,
    },
    wow: {
      wave: 'sq',
      range: '16',
      cutoff: -2.4,
      emphasis: 6,
      amount: 7.5,
      filterAttack: 5.2,
      filterDecay: 5.6,
      filterSustain: 1,
    },
  };

  it.each(SOUND_IDS)('%s reads back as the mock-up’s settings', (id) => {
    expect(fromPanel(modelDMap, soundPanel(modelDMap, id))).toMatchObject(MOCK_UP[id]);
  });
});
