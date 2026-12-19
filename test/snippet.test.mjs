import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { attr, mdAlt, mdLink, mdImg, htmlImg } from '../src/snippet.mjs';

test('plain badges come out as before', () => {
  const url = 'https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white';
  assert.equal(mdImg('Go', url), `![Go](${url})`);
  assert.equal(mdImg('Go', url, 'https://go.dev'), `[![Go](${url})](https://go.dev)`);
  assert.equal(htmlImg('Go', url, 'https://go.dev'), `<a href="https://go.dev"><img src="${url}" alt="Go"></a>`);
  assert.equal(htmlImg('Weights & Biases', 'u'), '<img src="u" alt="Weights & Biases">', 'a lone & stays as it is');
});

test('quotes, brackets and entities in names and links cannot break a snippet', () => {
  assert.equal(attr('say "hi" <b> &amp; &#38; a&b'), 'say &quot;hi&quot; &lt;b&gt; &amp;amp; &amp;#38; a&b');
  assert.equal(mdAlt('a [b] <c> \\d'), 'a \\[b\\] \\<c\\> \\\\d');
  assert.equal(mdLink('https://x.example/a b(c)'), '<https://x.example/a b(c)>');
  assert.equal(mdLink('https://x.example/<x>'), '<https://x.example/%3Cx%3E>');
  assert.equal(mdLink('mailto:you@example.com'), 'mailto:you@example.com');
  assert.equal(mdImg('[x](y)', 'u', 'l l'), '[![\\[x\\](y)](u)](<l l>)');
  assert.equal(htmlImg('"><script>', 'u?a=1&quot;', 'javascript:"'), '<a href="javascript:&quot;"><img src="u?a=1&amp;quot;" alt="&quot;&gt;&lt;script&gt;"></a>');
});

test('site/snippet.js is the same file as src/snippet.mjs', () => {
  assert.equal(readFileSync(new URL('../site/snippet.js', import.meta.url), 'utf8'), readFileSync(new URL('../src/snippet.mjs', import.meta.url), 'utf8'), 'run node scripts/build.mjs');
});
