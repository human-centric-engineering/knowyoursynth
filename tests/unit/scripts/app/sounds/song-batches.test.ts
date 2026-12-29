/**
 * The guard on the song batches (`f-library-blueprint` t-507): each synth's batch on disk is exactly what its `songs.ts`
 * builds on its library, so a song, a riff or a lane edited without running `write-songs.ts` fails here.
 *
 * @see scripts/app/sounds/write-songs.ts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { PresetSchema } from '@/lib/app/synths/validate';
import { buildRiffSong, songKey, type RiffSong } from '@/scripts/app/sounds/riff-songs';

const SCRIPTS = join(process.cwd(), 'scripts/app/sounds');
const DATA = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data');
const Batch = z.object({
  patterns: z.array(z.object({ key: z.string(), name: z.string(), pattern: z.unknown() })),
});
const Library = z.object({ sounds: z.array(PresetSchema) });
const read = (file: string): unknown => JSON.parse(readFileSync(join(DATA, file), 'utf8'));

const synths = readdirSync(SCRIPTS).filter((id) => existsSync(join(SCRIPTS, id, 'songs.ts')));
const batches = readdirSync(join(DATA, 'patterns'));

describe('the song batches', () => {
  it('finds the synths with songs', () => {
    expect(synths).toContain('poly-d');
  });

  it.each(synths)('%s: the batch is what its songs build', async (id) => {
    const { SONGS } = (await import(`@/scripts/app/sounds/${id}/songs.ts`)) as {
      SONGS: RiffSong[];
    };
    const file = batches.filter((name) => new RegExp(`^t\\d+-${id}-songs\\.json$`).test(name));
    expect(file).toHaveLength(1);
    const shipped = Batch.parse(read(`patterns/${file[0]}`)).patterns;
    const sounds = new Map(Library.parse(read(`sounds/${id}.json`)).sounds.map((s) => [s.id, s]));
    const built = SONGS.map((song) => ({
      key: songKey(id, song.sound),
      name: song.name,
      pattern: buildRiffSong(getSynthDef(id)!, sounds.get(song.sound)!, song),
    }));
    expect(shipped).toEqual(JSON.parse(JSON.stringify(built)));
  });
});
