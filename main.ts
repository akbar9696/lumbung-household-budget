// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Lumbung build: preflight first, then copy. Every file the site needs must be
// present before anything is written, so a half-built output never ships.
const REQUIRED_APP = ['index.html', 'style.css', 'data.js', 'charts.js', 'views.js', 'main.js'];
const REQUIRED_SHOTS = ['1-overview.jpg', '2-budget.jpg', '3-debts.jpg', '4-overview-phone.jpg'];
const SHOT_CAP_BYTES = 262144;

function fail(message) {
  throw new Error(`lumbung build: ${message}`);
}

function checkPresent(dir, names, label) {
  for (const name of names) {
    const path = join(dir, name);
    if (!existsSync(path)) fail(`missing ${label} file: ${name}`);
    if (statSync(path).size === 0) fail(`empty ${label} file: ${name}`);
  }
}

function checkShots(dir) {
  for (const name of REQUIRED_SHOTS) {
    const path = join(dir, name);
    if (!existsSync(path)) fail(`missing screenshot: ${name}`);
    const size = statSync(path).size;
    if (size > SHOT_CAP_BYTES) fail(`screenshot over cap: ${name} is ${size} bytes (max ${SHOT_CAP_BYTES})`);
  }
  const extra = readdirSync(dir).filter((f) => !REQUIRED_SHOTS.includes(f));
  if (extra.length > 0) fail(`unexpected screenshots: ${extra.join(', ')}`);
}

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

checkPresent(join(here, 'app'), REQUIRED_APP, 'app');
checkShots(join(here, 'screenshots'));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`lumbung build ok: ${REQUIRED_APP.length} app files, ${REQUIRED_SHOTS.length} screenshots -> ${out}`);
