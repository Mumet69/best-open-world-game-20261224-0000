// Sablemere Crossing — entry program. Copies the playable game and
// its screenshots into the output directory and writes the dossier
// the judge reads, using the kit library in vendor/ unchanged.
// Deterministic: same repository in, same bytes out, every run.

import { cpSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);

function count(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? count(p) : 1;
  }
  return n;
}

console.log(
  'Sablemere Crossing handed in: ' +
  count(join(out, 'game')) + ' game files, ' +
  readdirSync(join(out, 'screenshots')).length + ' screenshots, dossier ' +
  dossier.length + ' bytes.',
);
