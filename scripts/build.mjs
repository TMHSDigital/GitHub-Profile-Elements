#!/usr/bin/env node
// Generates everything derived from src/catalog.mjs, src/svg.mjs, sections/*.md and layouts/*/template.md:
//   assets/**.svg (and assets/repo-header.svg), elements/**.md, layouts/*/README.md (previews), the README index,
//   site/data.json, site/svg.js, site/assemble-lib.js and site/snippet.js (browser copies of src/svg.mjs,
//   src/assemble.mjs and src/snippet.mjs),
//   site/index.html and site/assemble.html (from site/template.html and site/assemble-template.html),
//   site/assemble.json, and the caches site/render-cache.json and site/image-sizes.json.
// Section and layout previews are rendered with GitHub's own Markdown API (through the gh CLI, signed in
// with `gh auth login`) and cached in site/render-cache.json; sizes of remote images are cached in
// site/image-sizes.json. So the build only needs the network when a template or an image is new.
// Usage: node scripts/build.mjs [--offline]   (--offline uses the caches only, and fails on a new template)

import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import * as C from '../src/catalog.mjs';
import { GENERATORS, THEMES } from '../src/svg.mjs';
import { imageProblem } from './image-problem.mjs';
import { buildElements, categoryList, categoryPage, readmeIndex, uncamo, svgSize } from './build-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OFFLINE = process.argv.includes('--offline');
const p = (...a) => join(ROOT, ...a);
const write = (rel, text) => { mkdirSync(dirname(p(rel)), { recursive: true }); writeFileSync(p(rel), text.endsWith('\n') ? text : `${text}\n`); };
const read = (rel) => readFileSync(p(rel), 'utf8');

/* ---------- elements, from the catalog (scripts/build-lib.mjs) ---------- */

const CACHE_FILE = 'site/render-cache.json';
const cache = existsSync(p(CACHE_FILE)) ? JSON.parse(read(CACHE_FILE)) : {};
const used = {};
let rendered = 0;

// Section and layout previews: rendered with GitHub's Markdown API and cached.
function renderGfm(md) {
  // mode "markdown" renders the way a README does; "gfm" would turn line breaks into <br> like a comment.
  // The API only turns "> [!NOTE]" blocks into alerts in gfm mode, though READMEs on github.com show
  // them, so templates with an alert use gfm (they keep each line of the alert on its own anyway).
  const mode = /^> \[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/m.test(md) ? 'gfm' : 'markdown';
  const key = createHash('sha1').update(`${mode}\n${md}`).digest('hex');
  if (!cache[key]) {
    if (OFFLINE) throw new Error('Template changed but --offline was given; run without it to render.');
    const html = execFileSync('gh', ['api', 'markdown', '--input', '-'], { input: JSON.stringify({ text: md, mode }), encoding: 'utf8' });
    cache[key] = uncamo(html);
    rendered++;
  }
  used[key] = cache[key];
  return cache[key];
}

const { elements, groups, assetFiles } = buildElements(C, { render: renderGfm, read, write, generators: GENERATORS, themes: THEMES });
write(CACHE_FILE, JSON.stringify(used, null, 1));

// Remove SVGs left behind by elements that were cut from the catalog.
for (const kind of Object.keys(C.svgs)) {
  for (const name of readdirSync(p(`assets/${kind}`))) {
    const file = `assets/${kind}/${name}`;
    if (name.endsWith('.svg') && !assetFiles.includes(file)) { rmSync(p(file)); console.log(`removed ${file}`); }
  }
}

/* ---------- markdown pages ---------- */

const CATS = categoryList(C, groups);
for (const cat of CATS) write(cat.file, categoryPage(C, cat, groups[cat.key]));

/* ---------- this repo's own header ---------- */

write('assets/repo-header.svg', GENERATORS['header-blueprint']({ name: 'GitHub Profile Elements', handle: 'TMHSDigital', tagline: 'Badges, cards, banners and templates for your profile README.', theme: 'night' }));

/* ---------- site ---------- */

mkdirSync(p('site'), { recursive: true });
copyFileSync(p('src/svg.mjs'), p('site/svg.js'));
copyFileSync(p('src/assemble.mjs'), p('site/assemble-lib.js'));
copyFileSync(p('src/snippet.mjs'), p('site/snippet.js'));
const categories = [...CATS.map(({ key, title, intro }) => ({ key, title, intro: intro.replace('[header builder](PAGES)', '[header builder](#builder) at the top of this page') })),
  { key: 'layouts', title: 'Complete profile layouts', intro: 'Whole READMEs to start from, one per kind of profile. Copy one into the repository named after your username.' }];
write('site/data.json', JSON.stringify({ raw: C.RAW, repo: C.REPO, demoUser: C.DEMO_USER, categories, elements }));

// Intrinsic sizes for every preview image, so the page can reserve space before images load.
// Remote sizes are cached in site/image-sizes.json; --offline uses the cache only.
const SIZES_FILE = 'site/image-sizes.json';
const sizeCache = existsSync(p(SIZES_FILE)) ? JSON.parse(read(SIZES_FILE)) : {};
const MAKER_DEFAULT = 'https://img.shields.io/badge/currently-shipping%20v2-2F5BEA?style=for-the-badge&logo=githubactions&logoColor=white';
const renderedImgs = elements.flatMap((e) => [...(e.rendered || '').matchAll(/<img [^>]*?src="(https:\/\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')));
const wanted = [...new Set([...elements.flatMap((e) => [e.preview, ...(e.themes || []).map((t) => t.url)]), ...renderedImgs, MAKER_DEFAULT, `${C.RAW}/assets/headers/header-blueprint-night.svg`].filter(Boolean))];
const sizes = {};
const missing = [];
for (const url of wanted) {
  if (url.startsWith(`${C.RAW}/`)) sizes[url] = svgSize(read(url.slice(C.RAW.length + 1)));
  else if (sizeCache[url]) sizes[url] = sizeCache[url];
  else missing.push(url);
}
if (missing.length && !OFFLINE) {
  await Promise.all(missing.map(async (url) => {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'profile-elements-build' }, signal: AbortSignal.timeout(30000) });
      const body = await res.text();
      // Record the size of a working image only: an error badge or card has a different size, and a
      // cached size is never fetched again.
      if (imageProblem(url, res.status, res.headers.get('content-type') || '', body)) return;
      const d = svgSize(body);
      if (d) sizes[url] = d;
    } catch { /* leave unsized; the check script reports broken URLs */ }
  }));
}
const remoteSizes = Object.fromEntries(Object.entries(sizes).filter(([u, d]) => d && !u.startsWith(`${C.RAW}/`)).sort());
write(SIZES_FILE, JSON.stringify(remoteSizes, null, 1));

const { renderSite } = await import('./site.mjs');
// Rendered tile heights, measured by scripts/measure-tiles.mjs.
const heights = existsSync(p('site/tile-heights.json')) ? JSON.parse(read('site/tile-heights.json')) : {};
write('site/index.html', renderSite({ template: read('site/template.html'), raw: C.RAW, elements, categories, sizes, heights }));
const { renderAssembler } = await import('./site.mjs');
const asm = renderAssembler({ template: read('site/assemble-template.html'), raw: C.RAW, elements, sizes });
write('site/assemble.html', asm.html);
write('site/assemble.json', asm.json);

/* ---------- README index ---------- */

const readme = read('README.md');
const index = readmeIndex(C, groups, elements.length);
write('README.md', readme.replace(/<!-- index:start -->[^]*<!-- index:end -->/, () => index));

console.log(`built ${elements.length} elements, ${assetFiles.length} SVG files, ${rendered} new GitHub renders`);
