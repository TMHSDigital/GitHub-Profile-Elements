#!/usr/bin/env node
// Records the rendered height of every card, header, divider, animation, section and layout tile at
// a desktop and a phone width, in site/tile-heights.json. scripts/build.mjs writes each height onto
// its tile as the space the tile reserves before it renders (styles.css, contain-intrinsic-size), so
// tiles keep their size when they come into view, however fast someone scrolls.
//
// Run it after adding or changing templates or SVGs, with Playwright installed somewhere Node can
// import it from:
//   1. node scripts/build.mjs                       (online: a new or changed template has to be rendered)
//   2. node scripts/serve.mjs 8080                  (leave it running)
//   3. in a second terminal: node scripts/measure-tiles.mjs [base url]   (default http://127.0.0.1:8080/)
//   4. node scripts/build.mjs --offline             (writes the new heights onto the tiles)
// Set PLAYWRIGHT to the path of a playwright package if it is not installed here, and CHROME to a
// Chrome or Chromium executable if Playwright has not downloaded its own.
//
// Each height is stored with a fingerprint of its tile's markup in site/index.html, and the file with one
// of styles.css ("$styles"; see scripts/tiles.mjs), so scripts/check.mjs can name the tiles whose height
// is out of date. Measure the page that site/index.html holds: build first, as in step 1.

import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tileHashes, stylesHash } from './tiles.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'site/tile-heights.json');
const BASE = process.argv[2] || 'http://127.0.0.1:8080/';
// Phone below the 640px breakpoint in styles.css, desktop above every breakpoint.
const WIDTHS = { desktop: [1366, 900], phone: [390, 844] };

let pw;
try {
  pw = process.env.PLAYWRIGHT ? await import(pathToFileURL(join(process.env.PLAYWRIGHT, 'index.mjs'))) : await import('playwright');
} catch {
  console.error('measure-tiles needs Playwright: install it (npm i --no-save playwright) or set PLAYWRIGHT to its folder.');
  process.exit(1);
}

const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const heights = {};
for (const [name, [width, height]] of Object.entries(WIDTHS)) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(BASE, { waitUntil: 'load' });
  // Find-in-page releases and builds every tile (site/app.js); then wait for fonts and images.
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+f' : 'Control+f');
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.querySelectorAll('.tile:not(.tile-badge) img')) img.loading = 'eager';
    await Promise.all([...document.querySelectorAll('.tile:not(.tile-badge) img')].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; setTimeout(r, 15000); }))));
  });
  await page.waitForTimeout(500);
  const got = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('.tile:not(.tile-badge)')];
    // Measure the content, not the reserved size. All at once: a grid row stretches to its tallest
    // tile, so one tile's height depends on its neighbours having rendered too.
    for (const t of tiles) t.style.contentVisibility = 'visible';
    return Object.fromEntries(tiles.map((t) => [t.id, Math.round(t.getBoundingClientRect().height)]));
  });
  for (const [id, h] of Object.entries(got)) (heights[id] ||= [0, 0])[name === 'desktop' ? 0 : 1] = h;
  console.log(`${name}: measured ${Object.keys(got).length} tiles at ${width}px`);
  await page.close();
}
await browser.close();

const before = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
const hashes = tileHashes(readFileSync(join(ROOT, 'site/index.html'), 'utf8'));
const sorted = Object.fromEntries(Object.entries(heights).sort(([a], [b]) => a.localeCompare(b)).map(([id, h]) => [id, [...h, hashes[id] || '']]));
// One tile per line, so a re-measure shows up in a diff as the tiles that changed.
const lines = [` "$styles": ${JSON.stringify(stylesHash(readFileSync(join(ROOT, 'site/styles.css'), 'utf8')))}`, ...Object.entries(sorted).map(([id, h]) => ` ${JSON.stringify(id)}: ${JSON.stringify(h).replace(/,/g, ', ')}`)];
writeFileSync(OUT, `{\n${lines.join(',\n')}\n}\n`);
const changed = Object.keys(sorted).filter((id) => String(before[id]?.slice(0, 2)) !== String(sorted[id].slice(0, 2))).length;
console.log(`wrote site/tile-heights.json: ${Object.keys(sorted).length} tiles, ${changed} new or changed`);
