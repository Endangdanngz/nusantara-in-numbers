// Nusantara in Numbers entry program (Node 22, standard library only).
// Hands in the site: copies this directory's app/ and screenshots/ to
// MAKEFUN_OUTPUT_DIR (default /output) and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
// Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Guards up front refuse an entry the scorer would refuse: a missing
// app/index.html, an app/ over 993 entries or 16 MiB, or a screenshots/
// folder with fewer than 3 or more than 4 images, any of them over 256 KiB.
// After writing the dossier, the program reads it back and re-checks the
// screenshot count and sizes, so a silent write failure cannot slip through.
//
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

function fail(message) {
  throw new Error(`main.ts guard: ${message}`);
}

function countEntries(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += 1;
    if (entry.isDirectory()) total += countEntries(join(dir, entry.name));
  }
  return total;
}

function dirBytes(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? dirBytes(path) : statSync(path).size;
  }
  return total;
}

function checkScreenshots(dir) {
  if (!existsSync(dir)) fail('screenshots/ is missing');
  const files = readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
  if (files.length < 3 || files.length > 4) fail(`screenshots/ holds ${files.length} images, expected 3 or 4`);
  for (const f of files) {
    const size = statSync(join(dir, f)).size;
    if (size > 262144) fail(`screenshot ${f} is ${size} bytes, over the 256 KiB cap`);
  }
  return files;
}

if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');
if (countEntries(appDir) > 993) fail('app/ holds more than 993 entries');
if (dirBytes(appDir) > 16777216) fail('app/ is larger than 16 MiB');
const shotFiles = checkScreenshots(shotsDir);

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// Cross-check the copy: every screenshot in the output must be byte-for-byte
// the same size as its source, so a partial copy is caught before the dossier.
for (const f of shotFiles) {
  const from = statSync(join(shotsDir, f)).size;
  const to = statSync(join(out, 'screenshots', f)).size;
  if (from !== to) fail(`copied screenshot ${f} is ${to} bytes, source is ${from} bytes`);
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Read-back verification: the dossier on disk must describe exactly the
// screenshots this run copied, so a truncated or stale write is caught here.
// buildDossier stores the images as a list of objects, each carrying a
// 'name' field, plus a schema tag and a cover index.
const written = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
if (written.schema !== 'makefun/dossier/v1') fail(`dossier.json schema is ${written.schema}`);
const rawImages = written.images;
const dossierShots = (Array.isArray(rawImages)
  ? rawImages.map((s) => s.name)
  : [...String(rawImages ?? '').matchAll(/'name': '([^']+)'/g)].map((m) => m[1])).sort();
if (JSON.stringify(dossierShots) !== JSON.stringify(shotFiles)) {
  fail(`dossier.json lists [${dossierShots.join(', ')}] but screenshots/ holds [${shotFiles.join(', ')}]`);
}
const coverIndex = Number(written.cover);
if (!Number.isInteger(coverIndex) || coverIndex < 0 || coverIndex >= shotFiles.length) {
  fail(`dossier.json cover index ${written.cover} is out of range for ${shotFiles.length} screenshots`);
}
console.log(`entry written to ${out}: app/ + ${shotFiles.length} screenshots + dossier.json`);
