// Fingerprints of what decides a tile's rendered height, so a measured height (site/tile-heights.json)
// can be told apart from a stale one. scripts/measure-tiles.mjs records them with the heights;
// scripts/check.mjs compares them with the current build.
import { createHash } from 'node:crypto';

const hash = (text) => createHash('sha1').update(text).digest('hex').slice(0, 10);

// Each tile's markup in a built page (site/index.html), keyed by id, without the reserved-height style
// the build writes from the measurements themselves. Deferred shelves hold their tiles as the same text.
export function tileHashes(html) {
  const out = {};
  for (const m of html.matchAll(/<article class="tile\b[^"]*" id="([^"]+)"[^>]*>[^]*?<\/article>/g)) {
    out[m[1]] = hash(m[0].replace(/ style="--ih:[^"]*"/, ''));
  }
  return out;
}

// The stylesheet: padding, gaps and breakpoints change heights too.
export const stylesHash = (css) => hash(css);

// Measured tiles whose markup changed since they were measured, and whether the stylesheet did.
export function staleHeights(heights, html, css) {
  const now = tileHashes(html);
  const tiles = Object.entries(heights).filter(([id, h]) => Array.isArray(h) && now[id] && h[2] !== now[id]).map(([id]) => id);
  return { tiles, styles: !!heights.$styles && heights.$styles !== stylesHash(css) };
}
