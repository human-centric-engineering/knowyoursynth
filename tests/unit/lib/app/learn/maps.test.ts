/**
 * The lesson maps (`f-learn` t-376, t-377, t-378): every map fits its synth, a map that names a control the synth does
 * not have fails, every idea is on the panel or marked absent with what to do instead, and the Model D's sounds read
 * back as the approved mock-up's settings.
 *
 * @see lib/app/learn/map-guard.ts
 * @see lib/app/learn/maps/index.ts
 */
import { describe, expect, it } from 'vitest';

import { CHECKLIST, SOUND_IDS, type LessonSettings, type SoundId } from '@/lib/app/learn/lesson';
import { controlsFor, fromPanel, soundPanel, type LessonMap } from '@/lib/app/learn/lesson-map';
import { mapProblems } from '@/lib/app/learn/map-guard';
import { FIRST_LESSON_SYNTH, LESSON_MAPS, lessonMap } from '@/lib/app/learn/maps';
import { wordsFor } from '@/lib/app/learn/maker-words';
import { modelDMap } from '@/lib/app/learn/maps/model-d';
import { sh09Map } from '@/lib/app/learn/maps/sh-09';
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

  it('speaks the words of the brand whose panel the synth copies', () => {
    const brands = LESSON_MAPS.map((m) => {
      const def = getSynthDef(m.synthId);
      return [m.synthId, def ? wordsFor(def.id, def.maker)?.brand : null];
    });
    expect(Object.fromEntries(brands)).toEqual({
      'model-d': 'Moog',
      'pro-1': 'Sequential',
      'sh-09': 'Roland',
      'sh-5': 'Roland',
      'ms-5': 'Roland',
      'behringer-odyssey': 'ARP',
      cat: 'Octave',
      'wasp-deluxe': 'EDP',
      polivoks: 'Formanta',
      neutron: 'Behringer',
      k2: 'Korg',
      'sub-37': 'Moog',
      'pro-800': 'Sequential',
    });
    // The Sub 37 is a Moog that does not speak the Minimoog's words, so it has a row of its own (t-382).
    expect(wordsFor('sub-37', 'Moog')).not.toBe(wordsFor('model-d', 'Behringer'));
    expect(wordsFor('sub-37', 'Moog')?.basics.map(([, says]) => says)).not.toContain('Contour');
    // The Neutron's words are its own, not every Behringer's: a Behringer copy with no row of its own has none yet,
    // so the guard still asks for them (t-381).
    expect(wordsFor('ub-xa-d', 'Behringer')).toBeNull();
    expect(wordsFor('minilogue-xd', 'Korg')).toBeNull();
    // The Minimoog's words are the Model D's, not every Moog's: a Moog with no row of its own has none yet (t-382).
    expect(wordsFor('grandmother', 'Moog')).toBeNull();
  });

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
        wave: { ...m.wave, options: { ...m.wave.options, saw: { 'osc1.wave': 'sawtooth' } } },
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

  it('fails a key tracking tolerance that reaches its off, or a tolerance on any other switch (t-382)', () => {
    const kb = { control: 'filter.cutoff', on: 2, off: 0 };
    expect(
      broken((m) => ({ ...m, more: { ...m.more, keyTrack: [{ ...kb, near: 2 }] } }))
    ).toContain("keyTrack: filter.cutoff's near reaches its off, or it is not a knob");
    expect(
      broken((m) => ({ ...m, more: { ...m.more, keyTrack: [{ ...kb, near: 0.5 }] } }))
    ).not.toContain("keyTrack: filter.cutoff's near reaches its off, or it is not a knob");
    expect(
      broken((m) => ({
        ...m,
        more: { ...m.more, keyTrack: [{ control: 'filter.kbd1', on: true, off: false, near: 1 }] },
      }))
    ).toContain("keyTrack: filter.kbd1's near reaches its off, or it is not a knob");
    expect(
      broken((m) => ({
        ...m,
        more: {
          ...m.more,
          lfoToFilter: { control: 'mod.toFilter', on: true, off: false, near: 1 },
        },
      }))
    ).toContain('Part 2 switch: mod.toFilter has a near, which only key tracking reads');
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

  it('fails a close-up that rings a control outside its frame (t-380)', () => {
    // The Model D's controllers column alone leaves FILTER MODULATION, in the switch column, off-frame.
    const problems = broken((m) => ({
      ...m,
      crops: {
        ...m.crops,
        controllers: { ...m.crops.controllers, areas: ['controllers'], rect: undefined },
      },
    }));
    expect(problems).toEqual([
      'close-up controllers: rings mod.toFilter, which is outside its frame',
    ]);
    // The map as written frames it with the LFO's, MOD DEPTH's and GLIDE's controls.
    expect(controlsFor(modelDMap, modelDMap.crops.controllers.settings)).toEqual(
      expect.arrayContaining(['lfo.rate', 'mod.depth', 'ctl.glide', 'mod.toFilter'])
    );
    expect(broken((m) => m)).toEqual([]);
  });

  it('fails an idea that is neither on the panel nor marked absent, or is both', () => {
    const { glide: _gone, ...more } = modelDMap.more;
    expect(broken((m) => ({ ...m, more }))).toContain(
      'glide: not on the panel, and not marked absent'
    );
    expect(broken((m) => ({ ...m, absent: { glide: { why: 'There is no glide.' } } }))).toContain(
      'glide: on the panel and marked absent'
    );
    expect(broken((m) => ({ ...m, more, absent: { glide: { why: ' ' } } }))).toContain(
      'glide: marked absent with nothing to say instead'
    );
    expect(
      broken((m) => ({ ...m, more, absent: { glide: { why: 'None.', reads: true } } }))
    ).toContain('glide: reads a boolean, not a number');
    expect(broken((m) => ({ ...m, more, absent: { glide: { why: 'None.', reads: 0 } } }))).toEqual(
      []
    );
  });

  it('fails a map that cannot hold the lesson’s start, or a checklist step with nothing to light', () => {
    const { saw: _saw, ...waves } = modelDMap.wave.options;
    expect(broken((m) => ({ ...m, wave: { ...m.wave, options: waves } }))).toContain(
      "wave: no saw, the lesson's start"
    );
    const { '8': _eight, ...ranges } = modelDMap.range.options;
    expect(broken((m) => ({ ...m, range: { ...m.range, options: ranges } }))).toContain(
      "range: no 8', the lesson's start"
    );
    const { knobs, release } = modelDMap;
    const { loudAttack: _a, loudDecay: _d, loudSustain: _s, ...rest } = knobs;
    expect(
      broken((m) => ({
        ...m,
        knobs: rest,
        release: { filterRelease: release.filterRelease },
        absent: {
          loudAttack: { why: 'x' },
          loudDecay: { why: 'x' },
          loudSustain: { why: 'x' },
          loudRelease: { why: 'x' },
        },
      }))
    ).toContain('checklist fade: every setting is absent, so "Show me" lights nothing');
  });

  it('reports a control the synth lacks once, however many links name it', () => {
    const problems = broken((m) => ({
      ...m,
      wave: {
        control: 'osc1.wav',
        options: { saw: { 'osc1.wav': 'saw' }, sq: { 'osc1.wav': 'sq' } },
      },
    }));
    expect(problems.filter((p) => p === 'wave: model-d has no control osc1.wav')).toHaveLength(1);
  });

  it('fails a wave or octave whose options never set its own control, or name a control the synth lacks', () => {
    expect(
      broken((m) => ({
        ...m,
        range: { control: 'osc1.range', options: { '8': { 'osc2.range': '8' } } },
      }))
    ).toContain('range: no option sets osc1.range');
    expect(
      broken((m) => ({
        ...m,
        wave: {
          ...m.wave,
          options: { ...m.wave.options, saw: { 'osc1.wave': 'saw', 'osc1.pw': 2 } },
        },
      }))
    ).toContain('wave: model-d has no control osc1.pw');
    expect(broken((m) => ({ ...m, wave: { control: 'osc1.wave', options: {} } }))).toEqual(
      expect.arrayContaining(['wave: no lesson value is on the panel'])
    );
  });

  it('holds a map with absent ideas to the same rules', () => {
    const sh09 = getSynthDef('sh-09');
    if (!sh09) throw new Error('no SH-09');
    expect(mapProblems(sh09Map, sh09, sh09.maker)).toEqual([]);
    const { lfoDepth: _gone, ...more } = sh09Map.more;
    expect(mapProblems({ ...sh09Map, more }, sh09, sh09.maker)).toEqual(
      expect.arrayContaining(['lfoToFilter: no switch and no depth to stand for it'])
    );
    expect(
      mapProblems(
        { ...sh09Map, absent: { ...sh09Map.absent, keyTrack: undefined } },
        sh09,
        sh09.maker
      )
    ).toContain('keyTrack: no switch makes the cutoff follow the keys');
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
