/**
 * Plays every patch that comes with effects through the real rack, dry and with them, and lists the ones that jump in
 * level (`f-patch-effects` t-484). A patch switched between the two should change in kind, not in loudness.
 *
 *   npx tsx scripts/app/sounds/check-effects.ts model-d            (a sound's id after it: that sound alone)
 *
 * The rack is Web Audio, so it runs in a headless Chrome: `CHROME_PATH`, or Google Chrome where macOS keeps it. Not a
 * gate, as CI has no browser: run it after changing a synth's effects. See `.context/app/patch-effects.md`. Printing
 * goes through `console`, as every script's does.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type IncomingMessage } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';
import { validatePreset } from '@/lib/app/synths/validate';
import type { EffectsJob } from '@/scripts/app/sounds/effects-page';

/** The most a patch's level may move, in dB either way. */
const MOST_DB = 3;
const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const LevelSchema = z.object({ rms: z.number(), peak: z.number() });
const ResultsSchema = z.array(z.object({ id: z.string(), dry: LevelSchema, wet: LevelSchema }));

function jobsOf(synthId: string, only: string[]): EffectsJob[] {
  const def = getSynthDef(synthId);
  if (!def) throw new Error(`${synthId} is not a synth`);
  const file = join(ROOT, 'prisma/seeds/app-knowyoursynth/data/sounds', `${synthId}.json`);
  const { sounds } = z
    .object({ sounds: z.array(z.unknown()) })
    .parse(JSON.parse(readFileSync(file, 'utf8')));
  return sounds.flatMap((raw) => {
    const checked = validatePreset(def, raw);
    if (!checked.ok) throw new Error(JSON.stringify(checked.problems));
    const s = checked.value;
    if (!s.fx || (only.length && !only.includes(s.id))) return [];
    const { values, cables } = presetState(def, s);
    const patched = Object.fromEntries(
      cables.flatMap((c) => [
        [c.from, true],
        [c.to, true],
      ])
    );
    const beat = 60 / s.phrase.bpm;
    const beats = Math.max(...s.phrase.steps.map(([at, , length]) => at + length));
    return [
      {
        id: s.id,
        params: def.toEngine(values, { wheel: 0, patched }),
        fx: s.fx,
        loop: Math.ceil(beats) * beat,
        notes: s.phrase.steps.map(([at, note, length, velocity]) => ({
          at: at * beat,
          note: note + (s.phrase.transpose ?? 0),
          length: length * beat,
          velocity: velocity ?? 0.85,
        })),
      },
    ];
  });
}

const bodyOf = async (req: IncomingMessage): Promise<string> => {
  const parts: Buffer[] = [];
  for await (const part of req) parts.push(Buffer.from(part as Uint8Array));
  return Buffer.concat(parts).toString('utf8');
};

async function measure(jobs: EffectsJob[]): Promise<z.infer<typeof ResultsSchema>> {
  const bundle = await build({
    entryPoints: [join(ROOT, 'scripts/app/sounds/effects-page.ts')],
    bundle: true,
    write: false,
    alias: { '@': ROOT },
  });
  const profile = mkdtempSync(join(tmpdir(), 'kys-effects-'));
  let close = (): void => {};
  try {
    const text = await new Promise<string>((done, fail) => {
      const server = createServer((req, res) => {
        if (req.method === 'POST')
          void bodyOf(req).then((body) => {
            res.end();
            if (req.url === '/done') done(body);
            else fail(new Error(body));
          }, fail);
        else if (req.url === '/jobs') res.end(JSON.stringify(jobs));
        else if (req.url === '/page.js')
          res.setHeader('content-type', 'text/javascript').end(bundle.outputFiles[0].text);
        else res.setHeader('content-type', 'text/html').end('<script src="/page.js"></script>');
      });
      server.listen(0, '127.0.0.1', () => {
        const at = server.address();
        const port = typeof at === 'object' && at ? at.port : 0;
        const chrome = spawn(
          CHROME,
          [
            '--headless',
            '--mute-audio',
            '--no-first-run',
            '--remote-debugging-port=0',
            `--user-data-dir=${profile}`,
            `http://127.0.0.1:${port}/`,
          ],
          { stdio: 'ignore' }
        );
        chrome.on('error', fail);
        chrome.on('exit', () => fail(new Error('Chrome closed before it finished')));
        close = () => {
          chrome.kill();
          server.close();
        };
      });
    });
    return ResultsSchema.parse(JSON.parse(text));
  } finally {
    close();
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

async function main([synthId, ...only]: string[]): Promise<number> {
  if (!synthId) throw new Error('Name a synth');
  const jobs = jobsOf(synthId, only);
  const rows = (await measure(jobs))
    .map((r) => ({ ...r, db: 20 * Math.log10(r.wet.rms / r.dry.rms) }))
    .sort((a, b) => b.db - a.db);
  if (rows.length !== jobs.length) throw new Error(`${rows.length} of ${jobs.length} measured`);
  const off = rows.filter((r) => !(Math.abs(r.db) <= MOST_DB));
  for (const r of only.length ? rows : off)
    console.log(
      `${r.id}: ${r.db > 0 ? '+' : ''}${r.db.toFixed(1)} dB, peak ${r.dry.peak.toFixed(2)} to ${r.wet.peak.toFixed(2)}`
    );
  console.log(`${rows.length} played, ${off.length} more than ${MOST_DB} dB from their dry level`);
  return off.length ? 1 : 0;
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err: unknown) => {
    console.error(err);
    process.exit(1);
  }
);
