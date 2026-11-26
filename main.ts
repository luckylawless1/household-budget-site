// DompetKita — make.fun entry program (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files (HTML, CSS and
// JavaScript, no build step, nothing fetched from the network). This program
// hands the entry in: it copies app/ and screenshots/ into the output
// directory and writes /output/dossier.json, the summary the judge reads
// (the screenshots, the first load's files and bytes, and the source), using
// the vendored make.fun library. vendor/makefun-frontend.ts must stay exactly
// as the kit shipped it: the scorer requires dossier.json to be byte for byte
// what its own copy of buildDossier writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear any stale output first, so a re-run never leaves files from an
// earlier version of the site (a deleted screenshot, a renamed page) behind.
for (const stale of ['app', 'screenshots', 'dossier.json']) {
  rmSync(join(outputDir, stale), { recursive: true, force: true });
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
