// TYPESETTER — hand-in program.
//
// When the grader runs this file it assembles the entry's output bundle:
// the playable game and its screenshots are copied into the output folder,
// and a dossier describing them is written alongside. Run it locally with
// MAKEFUN_OUTPUT_DIR set to a scratch folder to see the same result.
//
//   MAKEFUN_OUTPUT_DIR=/tmp/typesetter-revise node main.ts
//
// Node 22 or newer, standard library only — nothing is installed and
// nothing is fetched from the network.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The folder this file lives in is the repository root: the game, the
// screenshots and the vendored dossier library all sit beside it.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// The grader hands us /output; anywhere else, MAKEFUN_OUTPUT_DIR names
// the folder to fill instead.
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The dossier caps are the bounty's gate.json values: the text budget, the
// screenshot count and size, and the game tree limits buildDossier enforces.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

// Copy one of the entry's folders (game/ or screenshots/) into the output
// folder, replacing whatever an earlier run left there.
function mirrorFolder(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) {
    throw new Error(`missing ${name}/ in the repository — cannot hand in without it`);
  }
  cpSync(from, to, { recursive: true, force: true });
}

// How many plain files a folder holds, for the one-line summary at the end.
function countPlainFiles(folder: string): number {
  let total = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(dir, entry.name));
      else if (entry.isFile()) total += 1;
    }
  };
  walk(folder);
  return total;
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });

  mirrorFolder('game');
  mirrorFolder('screenshots');

  const dossier = buildDossier(outDir, dossierCaps);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);

  // Confirm the file really landed on disk before reporting success: a
  // silent short write would hand the grader an empty dossier.
  const written = statSync(dossierPath).size;
  if (written !== dossier.length || written === 0) {
    throw new Error(`dossier.json on disk is ${written} bytes, expected ${dossier.length}`);
  }

  const gameFiles = countPlainFiles(join(outDir, 'game'));
  const shotFiles = countPlainFiles(join(outDir, 'screenshots'));
  console.log(
    `handed in ${gameFiles} game files and ${shotFiles} screenshots; ` +
      `dossier.json is ${dossier.length} bytes in ${outDir}`,
  );
}

handIn();
