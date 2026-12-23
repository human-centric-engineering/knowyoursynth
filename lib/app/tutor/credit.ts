/**
 * Whether a design's name credits an artist (`f-tutor-guide` t-442). The credit rule is that a patch is described by its
 * sound, never named after an artist; the tutor's instructions say so, and this holds the name to it.
 *
 * The names are the databank's artists, matched whole and with their capitals, as a patch's name is a title. Only the
 * name is checked: a lesson may say "air" or "queen", and the databank does not hold every artist.
 */

/** Artists named by an ordinary word a patch may well be called by. "The Doors" in full is still the band. */
const EVERYDAY = new Set([
  'Air',
  'Cars',
  'Chromatics',
  'Doors',
  'Editors',
  'Europe',
  'Genesis',
  'Gong',
  'Japan',
  'Journey',
  'Justice',
  'Leftfield',
  'Orbital',
  'Parliament',
  'Prince',
  'Prodigy',
  'Pulp',
  'Queen',
  'Rush',
  'Solid Space',
  'Underworld',
  'Who',
  'Yes',
]);

/** The names one entry goes by: "Plastikman (Richie Hawtin)" is two, and "The Beatles" is also "Beatles". */
const namesOf = (artist: string): string[] =>
  artist
    .split(/[()]/)
    .map((n) => n.trim())
    .filter(Boolean)
    .flatMap((n) => (n.startsWith('The ') ? [n, n.slice(4)] : [n]))
    .filter((n) => !EVERYDAY.has(n));

const plain = (text: string) => text.replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
const isLetter = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

/** The artist `name` has in it, as whole words, or null. */
export function artistIn(name: string, artists: readonly string[]): string | null {
  const text = plain(name);
  const has = (n: string) => {
    for (let at = text.indexOf(n); at >= 0; at = text.indexOf(n, at + 1))
      if (!isLetter(text[at - 1]) && !isLetter(text[at + n.length])) return true;
    return false;
  };
  return artists.flatMap(namesOf).find((n) => has(plain(n))) ?? null;
}

/** The databank's artist a design's name has in it, or null. Loaded as it runs, as the seeds load every tool. */
export async function creditedArtist(name: string): Promise<string | null> {
  const { prisma } = await import('@/lib/db/client');
  const artists = await prisma.bankArtist.findMany({ select: { name: true } });
  return artistIn(
    name,
    artists.map((a) => a.name)
  );
}
