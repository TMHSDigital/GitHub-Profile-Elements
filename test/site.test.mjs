// makeRewriter adjusts the HTML GitHub's Markdown API renders before it goes into the gallery and the
// README assembler. The fixture below is copied from site/render-cache.json. Run with `node --test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRewriter } from '../scripts/site.mjs';

const raw = 'https://raw.githubusercontent.com/TMHSDigital/GitHub-Profile-Elements/main';
const header = `${raw}/assets/headers/header-diff-paper.svg`;
const badge = 'https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white';
const sizes = { [header]: [1200, 300], [badge]: [120, 28] };
const rewrite = makeRewriter({ raw, sizes });

const fixture = `<div class="markdown-heading"><h3 class="heading-element">Hi, I'm Your Name</h3><a id="user-content-hi-im-your-name" class="anchor" aria-label="Permalink: Hi, I'm Your Name" href="#hi-im-your-name"><span aria-hidden="true" class="octicon octicon-link"></span></a></div>
<p><img alt="Your Name: I build small tools that make other people faster." src="${header}" width="100%" style="max-width: 100%;"></p>
<p><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" style="max-width: 100%;"></p>
<themed-picture data-catalyst-inline="true"><picture>
<source media="(prefers-color-scheme: dark)" srcset="${raw}/assets/headers/header-diff-night.svg">
<source media="(prefers-color-scheme: light)" srcset="${header}">
<img alt="x" src="${header}" style="max-width: 100%;">
</picture></themed-picture>
<pre lang="text"><code>plain</code></pre>
<p><a href="#about">About</a></p>`;
const out = rewrite(fixture);

test('heading permalinks are removed, the heading stays', () => {
  assert.match(out, /^<h3 class="heading-element">Hi, I'm Your Name<\/h3>/);
  assert.doesNotMatch(out, /class="anchor"|markdown-heading/);
});

test('a width-only image keeps one style attribute, with its aspect ratio added (#7)', () => {
  const img = out.match(/<img alt="Your Name[^>]*>/)[0];
  assert.equal(img.match(/\sstyle=/g).length, 1);
  assert.match(img, /style="max-width: 100%;aspect-ratio:1200\/300;height:auto"/);
  assert.match(img, /src="assets\/headers\/header-diff-paper\.svg"/, 'own assets are served locally');
  assert.match(img, /loading="lazy" decoding="async"/);
});

test('an image with no size of its own gets its recorded width and height', () => {
  assert.match(out, /<img src="https:\/\/img\.shields\.io\/badge\/TypeScript-3178C6\?style=for-the-badge&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" style="max-width: 100%;" width="120" height="28"/);
});

test('<source> follows the stage instead of the OS setting, and themed-picture is unwrapped', () => {
  assert.match(out, /<source media="not all" data-scheme="dark" srcset="assets\/headers\/header-diff-night\.svg">/);
  assert.match(out, /<source media="all" data-scheme="light" srcset="assets\/headers\/header-diff-paper\.svg">/);
  assert.doesNotMatch(out, /themed-picture/);
});

test('lang attributes and in-page links are dropped', () => {
  assert.match(out, /<pre><code>plain<\/code><\/pre>/);
  assert.doesNotMatch(out, /href="#/);
});
