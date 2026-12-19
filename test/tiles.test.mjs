import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tileHashes, staleHeights, stylesHash } from '../scripts/tiles.mjs';
import { FALLBACK, fallbackCss } from '../scripts/site.mjs';

const page = (blurb, style = '') => `<div><article class="tile tile-svg" id="a"${style}><p>${blurb}</p></article>
<noscript class="rows"><article class="tile tile-badge" id="b" data-alt="B"><h3>B</h3></article></noscript></div>`;

test('every tile is fingerprinted, deferred ones too, and the reserved height does not count', () => {
  const h = tileHashes(page('One'));
  assert.deepEqual(Object.keys(h), ['a', 'b']);
  assert.equal(tileHashes(page('One', ' style="--ih:300px;--ih-m:280px"')).a, h.a);
  assert.notEqual(tileHashes(page('Two')).a, h.a);
});

test('a tile whose markup changed after measuring is reported, and so is a changed stylesheet', () => {
  const heights = { $styles: stylesHash('a{}'), a: [300, 280, tileHashes(page('One')).a] };
  assert.deepEqual(staleHeights(heights, page('One'), 'a{}'), { tiles: [], styles: false });
  assert.deepEqual(staleHeights(heights, page('Two'), 'a{}'), { tiles: ['a'], styles: false });
  assert.deepEqual(staleHeights(heights, page('One'), 'a{color:red}'), { tiles: [], styles: true });
  assert.deepEqual(staleHeights({ a: [300, 280] }, page('One'), ''), { tiles: ['a'], styles: false }, 'a height without a fingerprint counts as stale');
});

test('fallback sizes reach the page as CSS custom properties, badges without their padding', () => {
  const css = fallbackCss();
  for (const k of Object.keys(FALLBACK)) assert.match(css, new RegExp(`--fb-${k}:\\d+px`));
  assert.match(css, new RegExp(`--fb-badge:${FALLBACK.badge - 20}px`));
  assert.match(css, new RegExp(`--fb-figure:${FALLBACK.figure}px`));
  const styles = readFileSync(new URL('../site/styles.css', import.meta.url), 'utf8');
  for (const k of Object.keys(FALLBACK)) assert.match(styles, new RegExp(`var\\(--fb-${k}\\)`), `styles.css doesn't use --fb-${k}`);
});
