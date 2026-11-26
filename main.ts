// Hearthhold — make.fun entry for best-household-budget-site-20261126-1457.
//
// The entrypoint (Node 22, standard library only) hands the site in: it
// copies this repository's app/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// judge reads exactly the site in this repository. Nothing is installed, no
// network is used, and the run is deterministic: two runs write the same
// bytes. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from an empty output directory so a stale file from an earlier run
// can never leak into the dossier.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps are the scorer's own (see the kit's gate): at most 4 screenshots
// of 256 KiB, app/ at most 993 files and 16 MiB, dossier text at most 160 KiB.
// buildDossier refuses anything past them, so a bad build fails loudly here
// instead of silently shipping a dossier the gate would reject.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Hearthhold dossier written to ${join(out, 'dossier.json')}`);
