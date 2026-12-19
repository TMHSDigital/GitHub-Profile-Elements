#!/usr/bin/env node
// Verifies that every image in the library renders.
//  - Also: animated SVGs honour prefers-reduced-motion, and alt text on this repo's own SVGs
//    matches each SVG's aria-label.
//  - Collects image URLs from site/data.json (previews), every markdown file and the site's HTML.
//  - Remote URLs: must answer 200 with an image content type, and must not be an error image:
//    shields.io badges are rejected when their text says "invalid", "not found" and so on, or when a
//    requested logo is missing; stats cards are rejected when they render an error message.
//  - This repo's raw.githubusercontent.com URLs are checked against the local file (exists and is
//    well-formed SVG) unless --remote is given, in which case they are fetched like the rest.
// Usage: node scripts/check.mjs [--remote] [--verbose]

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REMOTE = process.argv.includes('--remote');
const VERBOSE = process.argv.includes('--verbose');
const data = JSON.parse(readFileSync(join(ROOT, 'site/data.json'), 'utf8'));
const OWN_RAW = data.raw;

/* ---------- collect ---------- */

const urls = new Map(); // url -> Set(where)
const note = (url, where) => {
  url = url.replace(/&amp;/g, '&').trim();
  if (!/^https?:\/\//.test(url)) return;
  if (/YOUR_HANDLE|YOUR_REPO|REPO_ONE|REPO_TWO|YOUR_ID|YOUR_PACKAGE|YOUR_IMAGE/.test(url)) return; // placeholders; their previews are checked instead
  if (!urls.has(url)) urls.set(url, new Set());
  urls.get(url).add(where);
};

for (const e of data.elements) {
  if (e.preview) note(e.preview, `data.json:${e.id}`);
  for (const t of e.themes || []) note(t.url, `data.json:${e.id}`);
  if (e.rendered) collectHtml(e.rendered, `data.json:${e.id}`);
}

function collectHtml(html, where) {
  for (const m of html.matchAll(/<img[^>]*?\ssrc="([^"]+)"/g)) note(m[1], where);
  for (const m of html.matchAll(/<source[^>]*?\ssrcset="([^"]+)"/g)) note(m[1], where);
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(md|html)$/.test(name)) {
      const text = readFileSync(full, 'utf8');
      const where = relative(ROOT, full).replace(/\\/g, '/');
      collectHtml(text, where);
      for (const m of text.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) note(m[1], where);
      // relative images in markdown must exist
      for (const m of text.matchAll(/(?:<img[^>]*?\ssrc=|!\[[^\]]*\]\()"?((?!https?:|data:|#)[^")\s]+\.(?:svg|png|jpe?g|gif))/g)) {
        // site/ is deployed with assets/ beside it, and scripts/social-preview.html is served the same way
        // Absolute paths on the Pages site (/GitHub-Profile-Elements/...) map to site/ and assets/ too.
        const rel = m[1].replace(/^\/GitHub-Profile-Elements\//, '');
        const deployed = /^(site|scripts)$/.test(relative(ROOT, dirname(full)).replace(/\\/g, '/'));
        const target = deployed ? join(ROOT, rel.startsWith('assets/') ? '' : 'site', rel) : join(dirname(full), rel);
        if (!existsSync(target)) local.push(`${where}: missing relative image ${m[1]}`);
      }
    }
  }
}
const local = [];
walk(ROOT);

/* ---------- alt text matches the image ---------- */
// An <img> of one of this repo's own SVGs must either be decorative (alt="") or say what the
// SVG's own aria-label says, so screen-reader users hear the same thing everywhere it is used.

const norm = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/[.\s]+$/, '').toLowerCase();
function altWalk(dir) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) { altWalk(full); continue; }
    if (!/\.md$/.test(name)) continue;
    const text = readFileSync(full, 'utf8');
    for (const m of text.matchAll(/<img\b[^>]*>/g)) {
      const src = (m[0].match(/\ssrc="([^"]+)"/) || [])[1] || '';
      const alt = (m[0].match(/\salt="([^"]*)"/) || [])[1];
      const own = src.startsWith(`${OWN_RAW}/assets/`) && src.endsWith('.svg') && src.slice(OWN_RAW.length + 1);
      if (!own || !existsSync(join(ROOT, own))) continue;
      if (alt === undefined) { local.push(`${relative(ROOT, full)}: <img> of ${own} has no alt`); continue; }
      if (alt === '') continue;
      const label = (readFileSync(join(ROOT, own), 'utf8').match(/aria-label="([^"]*)"/) || [])[1];
      if (label && norm(alt) !== norm(label)) local.push(`${relative(ROOT, full)}: alt "${alt}" does not match ${own} ("${label}")`);
    }
  }
}
altWalk(ROOT);

/* ---------- local SVG checks ---------- */

function wellFormed(svg) {
  const body = svg.replace(/<!--[^]*?-->/g, '').replace(/<!\[CDATA\[[^]*?\]\]>/g, '').replace(/<\?[^]*?\?>/g, '');
  const stack = [];
  for (const m of body.matchAll(/<(\/?)([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g)) {
    const [, close, name, , self] = m;
    if (self) continue;
    if (close) { if (stack.pop() !== name) return `unexpected </${name}>`; } else stack.push(name);
  }
  if (stack.length) return `unclosed <${stack.at(-1)}>`;
  if (!/^\s*<svg[\s>]/.test(body)) return 'does not start with <svg>';
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/i.test(body)) return 'unescaped &';
  return null;
}

function checkLocalSvg(rel, where) {
  const file = join(ROOT, rel);
  if (!existsSync(file)) return `${rel}: file missing (used by ${where})`;
  const err = wellFormed(readFileSync(file, 'utf8'));
  return err ? `${rel}: ${err}` : null;
}

for (const dir of ['assets']) {
  (function svgWalk(d) {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) svgWalk(full);
      else if (name.endsWith('.svg')) {
        const text = readFileSync(full, 'utf8');
        const err = wellFormed(text);
        if (err) local.push(`${relative(ROOT, full)}: ${err}`);
        // Every animation must stop for viewers who ask for reduced motion.
        if (/animation\s*:/.test(text) && !/prefers-reduced-motion:\s*reduce/.test(text)) local.push(`${relative(ROOT, full)}: animates without a prefers-reduced-motion rule`);
      }
    }
  })(join(ROOT, dir));
}

/* ---------- remote checks ---------- */

const SHIELDS_ERRORS = /^(invalid|not found|repo not found|inaccessible|no releases or repo not found|resource not found|unable to select next github token from pool|custom badge not found|domain is blocked|bad request|unknown error|unparseable json response|no tags found|no status|workflow not found|branch not found)$/i;
const CARD_ERRORS = /(Something went wrong|Could not fetch|Could not find|Could not resolve|Maximum retries exceeded|User not found|Repo not found|Missing params|Bad credentials|An unexpected error|Please add an? (username|user))/i;

async function fetchCheck(url) {
  let res, body;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await fetch(url, { headers: { 'user-agent': 'profile-elements-link-check', accept: 'image/*,*/*' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
      body = await res.text();
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      res = { status: 0, headers: new Map(), error: err.message };
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  if (!res.status) return `network error: ${res.error}`;
  if (res.status !== 200) return `HTTP ${res.status}`;
  const type = res.headers.get('content-type') || '';
  if (!type.startsWith('image/')) return `content-type ${type || 'missing'}`;
  const host = new URL(url).hostname;
  if (host === 'img.shields.io') {
    const title = (body.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const message = title.includes(': ') ? title.split(': ').slice(1).join(': ') : title;
    if (SHIELDS_ERRORS.test(message.trim())) return `badge says "${title}"`;
    if (new URL(url).searchParams.get('logo') && !body.includes('<image')) return 'logo missing (unknown Simple Icons slug?)';
  } else if (type.includes('svg')) {
    const text = [...body.matchAll(/>([^<]{3,})</g)].map((m) => m[1]).join(' ');
    const hit = text.match(CARD_ERRORS);
    if (hit) return `image renders an error: "${text.slice(Math.max(0, hit.index - 20), hit.index + 80).trim()}"`;
  }
  return null;
}

const failures = [...local];
const list = [...urls.keys()];
let done = 0;
const queue = [...list];
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    const where = [...urls.get(url)].slice(0, 2).join(', ');
    let err;
    if (!REMOTE && url.startsWith(`${OWN_RAW}/`)) err = checkLocalSvg(url.slice(OWN_RAW.length + 1), where);
    else err = await fetchCheck(url);
    done++;
    if (err) failures.push(`${url}\n    ${err}\n    used in ${where}`);
    else if (VERBOSE) console.log(`ok  ${url}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

console.log(`checked ${list.length} image URLs and ${local.length ? 'found local problems' : 'all local SVG files'}`);
if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n\n${failures.join('\n\n')}`);
  process.exit(1);
}
console.log('every image renders');

// Tiles without a measured height reserve a generic one and can shift the page as they render.
const heights = existsSync(join(ROOT, 'site/tile-heights.json')) ? JSON.parse(readFileSync(join(ROOT, 'site/tile-heights.json'), 'utf8')) : {};
const unmeasured = data.elements.filter((e) => e.kind !== 'badge' && !heights[e.id]).map((e) => e.id);
if (unmeasured.length) console.warn(`note: ${unmeasured.length} tile(s) have no measured height; run scripts/measure-tiles.mjs: ${unmeasured.join(', ')}`);
