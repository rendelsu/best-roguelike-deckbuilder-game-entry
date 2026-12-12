// CINDER LEDGER entry program. Node standard library only, plain JavaScript
// in a .ts file. The game itself is the static game/ folder beside this
// file; this program hands it in by copying game/ and screenshots/ into the
// output folder and writing dossier.json with the kit's vendored
// buildDossier, exactly as the gate rebuilds it.
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Caps the scorer enforces: dossier text, screenshot count/size, game size.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html missing beside main.ts');
}
for (const part of ['game', 'screenshots']) {
  const from = join(here, part);
  if (!existsSync(from)) throw new Error('missing ' + part + '/ beside main.ts');
  cpSync(from, join(out, part), { recursive: true });
}
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const bytes = Buffer.byteLength(dossier, 'utf8');
  console.log('CINDER LEDGER handed in: game/, screenshots/, dossier.json (' + bytes + ' bytes) -> ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
