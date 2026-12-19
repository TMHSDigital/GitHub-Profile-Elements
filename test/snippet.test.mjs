import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { attr, mdAlt, mdLink, mdImg, htmlImg, esc, shieldsLabel, MAKER_DEFAULTS, makerUrl, makerAlt } from '../src/snippet.mjs';
import { browserCopy } from '../scripts/build-lib.mjs';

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
  assert.equal(readFileSync(new URL('../site/snippet.js', import.meta.url), 'utf8'), browserCopy(readFileSync(new URL('../src/snippet.mjs', import.meta.url), 'utf8')), 'run node scripts/build.mjs');
});

test('the badge maker builds its URL and alt text from its form', () => {
  assert.equal(makerUrl(MAKER_DEFAULTS), 'https://img.shields.io/badge/currently-shipping%20v2-2F5BEA?style=for-the-badge&logo=githubactions&logoColor=white');
  assert.equal(makerAlt(MAKER_DEFAULTS), 'currently: shipping v2');
  assert.equal(makerUrl({ message: 'a-b_c', color: '#abc', style: 'flat' }), 'https://img.shields.io/badge/a--b__c-abc?style=flat');
  assert.equal(makerUrl({ label: 'x', color: '', style: 'flat', logo: ' GitHub ' }), 'https://img.shields.io/badge/x-%20-555555?style=flat&logo=github&logoColor=white');
  assert.equal(makerAlt({}), 'badge');
});

test('esc and the label encoder', () => {
  assert.equal(esc('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(esc(undefined), '');
  assert.equal(shieldsLabel('Pi-hole_x y'), 'Pi--hole__x%20y');
});

test('browser copies point their imports at the other browser copies', () => {
  assert.equal(browserCopy("import { esc } from './snippet.mjs';\nimport x from 'node:fs';"), "import { esc } from './snippet.js';\nimport x from 'node:fs';");
});
