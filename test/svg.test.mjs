// The SVG generators turn what people type into the header builder into SVG they download and commit,
// so every generator is run with default, hostile, empty and unusual input. Run with `node --test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GENERATORS, THEMES, DEFAULTS, esc } from '../src/svg.mjs';
import { wellFormed } from '../scripts/well-formed.mjs';
import { browserCopy } from '../scripts/build-lib.mjs';

const ids = Object.keys(GENERATORS);
const themes = Object.keys(THEMES);
const HOSTILE = `<script>&"'</x>]]>`;
const hostile = (v) => (typeof v === 'string' ? HOSTILE : Array.isArray(v) ? v.map(hostile) : v);
const each = (fn) => { for (const id of ids) for (const theme of themes) fn(id, theme); };

test('esc escapes markup characters and treats null and undefined as empty', () => {
  assert.equal(esc('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(esc(0), '0');
  assert.equal(esc(undefined), '');
  assert.equal(esc(null), '');
});

test('every generator, in every theme, gives well-formed, labelled SVG for the defaults', () => {
  each((id, theme) => {
    const svg = GENERATORS[id]({ theme });
    assert.match(svg, /^<svg[\s>]/, `${id} ${theme}`);
    assert.equal(wellFormed(svg), null, `${id} ${theme}`);
    assert.match(svg, /aria-label="[^"]+"/, `${id} ${theme}: aria-label`);
  });
});

test('text with markup in every field stays text', () => {
  const input = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, hostile(v)]));
  each((id, theme) => {
    const svg = GENERATORS[id]({ ...input, theme });
    assert.equal(wellFormed(svg), null, `${id} ${theme}`);
    assert.doesNotMatch(svg, /<script/i, `${id} ${theme}`);
    for (const tag of svg.match(/<[^>]+>/g)) assert.equal((tag.match(/"/g) || []).length % 2, 0, `${id} ${theme}: quote breaks out of ${tag.slice(0, 60)}`);
  });
});

test('a language color that is not a hex code does not reach the SVG', () => {
  const svg = GENERATORS['header-spectrum']({ langs: [['Go', '"/><script>x</script>', 50], ['Rust', 'DEA584', 50]] });
  assert.equal(wellFormed(svg), null);
  assert.doesNotMatch(svg, /<script/);
  assert.match(svg, /fill="#DEA584"/);
});

test('empty lists give a whole SVG, not an error or NaN', () => {
  const input = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, Array.isArray(v) ? [] : v]));
  each((id, theme) => {
    let svg;
    assert.doesNotThrow(() => { svg = GENERATORS[id]({ ...input, theme }); }, `${id} ${theme}`);
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/, `${id} ${theme}`);
    assert.equal(wellFormed(svg), null, `${id} ${theme}`);
  });
});

test('long names and text outside the Basic Multilingual Plane stay well-formed', () => {
  for (const input of [{ name: 'N'.repeat(300), handle: 'h'.repeat(300) }, { name: '𝔄𝔡𝔞 🙂 李小龙', handle: '🙂' }]) {
    for (const id of ids) {
      const svg = GENERATORS[id](input);
      assert.equal(wellFormed(svg), null, id);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined/, id);
    }
  }
});

test('the same input always gives the same SVG (identicons and hashes are stable)', () => {
  for (const id of ids) {
    const input = { name: 'Ada Lovelace', handle: 'ada', theme: 'night' };
    assert.equal(GENERATORS[id](input), GENERATORS[id](input), id);
  }
});

test('headers end with their hairline frame', () => {
  for (const id of ids.filter((x) => x.startsWith('header-'))) {
    assert.match(GENERATORS[id]({}), /<rect x="0\.5" y="0\.5" width="1199" height="299"[^>]*\/>\n<\/svg>$/, id);
  }
});

test('anything animated holds still for reduced motion, with typed input too', () => {
  const input = { name: 'Ada', handle: 'ada', lines: ['one', 'two'], stack: ['Go'], tasks: ['a', 'b', 'c'] };
  for (const id of ids) {
    for (const svg of [GENERATORS[id]({}), GENERATORS[id](input)]) {
      if (/animation:/.test(svg)) assert.match(svg, /prefers-reduced-motion: ?reduce/, id);
    }
  }
});

test('the Crossword keeps every letter of a name in any script', () => {
  const cells = (svg) => [...svg.matchAll(/font-weight="600" fill="[^"]+">([^<]*)<\/text>/g)].map((m) => m[1]).join('');
  assert.ok(cells(GENERATORS['header-crossword']({ name: 'José', role: 'Dev' })).startsWith('JOSÉ'));
  assert.equal(cells(GENERATORS['header-crossword']({ name: '李小龙', role: 'Maker' })), '李小龙');
});

test('the Receipt escapes a handle after upper-casing it', () => {
  const svg = GENERATORS['header-receipt']({ handle: 'a&b' });
  assert.match(svg, /@A&amp;B</);
  assert.equal(wellFormed(svg), null);
});

test('site/svg.js is the same file as src/svg.mjs', () => {
  assert.equal(readFileSync(new URL('../site/svg.js', import.meta.url), 'utf8'), browserCopy(readFileSync(new URL('../src/svg.mjs', import.meta.url), 'utf8')), 'run node scripts/build.mjs');
});
