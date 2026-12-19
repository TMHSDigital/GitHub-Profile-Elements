import test from 'node:test';
import assert from 'node:assert/strict';
import { slug, luminance, shieldsLabel, badgeUrl, mdImg, htmlImg, uncamo, anchorer, svgSize, toReplace, imagesSayYourName, makeDemo, buildElements, categoryList, categoryPage, readmeIndex } from '../scripts/build-lib.mjs';
import * as C from '../src/catalog.mjs';

test('slug spells out + and # so C++, C# and C stay apart', () => {
  assert.equal(slug('C++'), 'cplusplus');
  assert.equal(slug('C#'), 'csharp');
  assert.equal(slug('C'), 'c');
  assert.equal(slug('  Node.js / Deno '), 'node-js-deno');
});

test('a badge logo is black on light colors and white on dark ones, unless the catalog says', () => {
  assert.ok(luminance('FFFFFF') > 0.99 && luminance('000000') === 0);
  assert.match(badgeUrl({ label: 'JS', color: 'F7DF1E', logo: 'javascript' }), /logoColor=black/);
  assert.match(badgeUrl({ label: 'Go', color: '00ADD8', logo: 'go' }), /logoColor=white/);
  assert.match(badgeUrl({ label: 'X', color: '000000', logo: 'x', logoColor: 'red' }), /logoColor=red/);
  assert.doesNotMatch(badgeUrl({ label: 'Plain', color: '333333' }), /logo/);
});

test('badge labels double dashes and underscores, as shields.io wants', () => {
  assert.equal(shieldsLabel('Pi-hole'), 'Pi--hole');
  assert.equal(shieldsLabel('snake_case'), 'snake__case');
  assert.equal(shieldsLabel('C#'), 'C%23');
  assert.equal(badgeUrl({ label: 'Pi-hole', color: '96060C' }), 'https://img.shields.io/badge/Pi--hole-96060C?style=for-the-badge');
});

test('snippets link the badge only when there is a link', () => {
  assert.equal(mdImg('Go', 'u'), '![Go](u)');
  assert.equal(mdImg('Go', 'u', 'l'), '[![Go](u)](l)');
  assert.equal(htmlImg('Go', 'u', 'l', ' width="9"'), '<a href="l"><img src="u" alt="Go" width="9"></a>');
});

test('uncamo puts the real image URL back and drops the link GitHub wraps around badges', () => {
  const html = '<a target="_blank" rel="noopener noreferrer nofollow" href="https://img.shields.io/badge/a-b"><img src="https://camo.githubusercontent.com/abc123/def456" alt="a" data-canonical-src="https://img.shields.io/badge/a-b"></a>';
  assert.equal(uncamo(html), '<img src="https://img.shields.io/badge/a-b" alt="a">');
});

test('heading anchors follow GitHub: punctuation dropped, duplicates numbered', () => {
  const a = anchorer();
  assert.equal(a('C++ & C#'), 'c--c');
  assert.equal(a('Now playing'), 'now-playing');
  assert.equal(a('Now playing'), 'now-playing-1');
  assert.equal(a('Now playing'), 'now-playing-2');
  assert.equal(anchorer()('Now playing'), 'now-playing', 'each page starts afresh');
});

test('svgSize reads width and height, falls back to the viewBox, and gives up without either', () => {
  assert.deepEqual(svgSize('<svg width="120.4" height="28px">'), [120, 28]);
  assert.deepEqual(svgSize('<svg viewBox="0 0 1200 300" width="100%">'), [1200, 300]);
  assert.deepEqual(svgSize('<svg viewBox="0,0,40,20">'), [40, 20]);
  assert.equal(svgSize('<svg>'), null);
  assert.equal(svgSize('not an svg'), null);
});

test('the placeholder note lists what the text asks for, not what images say', () => {
  assert.equal(toReplace('Hi YOUR_HANDLE, see REPO_ONE and you@example.com'), '`YOUR_HANDLE`, `REPO_ONE` and `you@example.com`');
  assert.equal(toReplace('<img alt="Your Name" src="x">'), '');
  assert.equal(toReplace('nothing here'), '');
  assert.ok(imagesSayYourName('<img src="h.svg" alt="Your Name: builds things">'));
});

test('demo fills placeholders with the sample account and borrows the snake', () => {
  const demo = makeDemo({ DEMO_USER: 'demo', DEMO_REPO: 'demo/thing' });
  assert.equal(demo('YOUR_HANDLE/YOUR_REPO'), 'demo/thing');
  assert.equal(demo('https://raw.githubusercontent.com/YOUR_HANDLE/YOUR_HANDLE/output/snake.svg'), 'https://raw.githubusercontent.com/Platane/snk/output/snake.svg');
});

// A catalog small enough to read, with a stub renderer and in-memory files.
const MINI = {
  RAW: 'https://raw.example/repo/main', PAGES: 'https://pages.example', DEMO_USER: 'demo', DEMO_REPO: 'demo/thing',
  languages: [['C#', '512BD4', 'dotnet'], ['Plain', 'FFFFFF']], frameworks: [], tools: [],
  socials: [['Mastodon', '6364FF', 'mastodon', 'https://mastodon.social/@YOUR_HANDLE']],
  status: [
    { name: 'Stars', path: 'github/stars/{repo}', link: 'https://github.com/{repo}', query: { label: 'stars' } },
    { name: 'Fixed', static: ['made with', 'tea', '2F5BEA'] },
  ],
  cards: [{ id: 'stats', name: 'Stats', url: 'https://cards.example/?u={user}', width: 400, service: 'Cards', serviceUrl: 'https://cards.example' }],
  svgs: { headers: [{ id: 'header-x', name: 'X', blurb: 'An x.', custom: true }], dividers: [{ id: 'divider-y', name: 'Y', blurb: 'A y.' }], animated: [] },
  sections: [{ id: 'hello', name: 'Hello', blurb: 'Says hello.' }],
  layouts: [{ id: 'mini', name: 'Mini', blurb: 'Small.' }],
};
function buildMini() {
  const files = { 'sections/hello.md': 'Hi YOUR_HANDLE\n', 'layouts/mini/template.md': '<img src="h.svg" alt="Your Name">\n\nBy YOUR_HANDLE' };
  const written = {};
  const rendered = [];
  const out = buildElements(MINI, {
    render: (md) => { rendered.push(md); return `<p>${md}</p>`; },
    read: (rel) => files[rel],
    write: (rel, text) => { written[rel] = text; },
    generators: { 'header-x': ({ theme }) => `<svg aria-label="Your Name: ${theme}"></svg>`, 'divider-y': () => '<svg></svg>' },
    themes: { night: {}, paper: {} },
  });
  return { ...out, written, rendered };
}

test('buildElements makes one element per catalog entry, with ids from the names', () => {
  const { elements, groups } = buildMini();
  assert.deepEqual(elements.map((e) => e.id), ['languages-csharp', 'languages-plain', 'socials-mastodon', 'status-stars', 'status-fixed', 'card-stats', 'header-x', 'divider-y', 'section-hello', 'layout-mini']);
  assert.equal(groups.languages[1].note, 'Simple Icons has no logo for this brand, so the badge is text only.');
  assert.equal(groups.socials[0].markdown, '[![Mastodon](https://img.shields.io/badge/Mastodon-6364FF?style=for-the-badge&logo=mastodon&logoColor=white)](https://mastodon.social/@YOUR_HANDLE)');
});

test('live badges preview the demo repository; the snippet keeps the placeholders', () => {
  const [stars, fixed] = buildMini().groups.status;
  assert.equal(stars.preview, 'https://img.shields.io/github/stars/demo/thing?style=for-the-badge&label=stars');
  assert.equal(stars.markdown, '[![Stars](https://img.shields.io/github/stars/YOUR_HANDLE/YOUR_REPO?style=for-the-badge&label=stars)](https://github.com/YOUR_HANDLE/YOUR_REPO)');
  assert.ok(stars.live && !fixed.live);
  assert.equal(fixed.markdown, '![Fixed](https://img.shields.io/badge/made%20with-tea-2F5BEA?style=for-the-badge)');
});

test('SVGs are written once per theme, alt text comes from the SVG, dividers are decorative', () => {
  const { written, groups, assetFiles } = buildMini();
  assert.deepEqual(assetFiles, ['assets/headers/header-x-night.svg', 'assets/headers/header-x-paper.svg', 'assets/dividers/divider-y.svg']);
  assert.equal(written['assets/headers/header-x-paper.svg'], '<svg aria-label="Your Name: paper"></svg>');
  assert.match(groups.headers[0].markdown, /alt="Your Name: night"/);
  assert.match(groups.dividers[0].markdown, /alt=""/);
  assert.ok(groups.headers[0].custom && !groups.dividers[0].custom);
});

test('templates render with the demo account filled in, and layouts get a preview README', () => {
  const { rendered, written, groups } = buildMini();
  assert.deepEqual(rendered, ['Hi demo', '<img src="h.svg" alt="Your Name">\n\nBy demo']);
  assert.equal(groups.sections[0].markdown, 'Hi YOUR_HANDLE');
  const readme = written['layouts/mini/README.md'];
  assert.match(readme, /replace `YOUR_HANDLE`\./);
  assert.match(readme, /header builder\]\(https:\/\/pages\.example\/#builder\)/);
  assert.ok(readme.endsWith('By demo'));
});

test('category pages and the README index come from the groups', () => {
  const { groups, elements } = buildMini();
  groups.headers = groups.headers.concat(groups.headers.map((e) => ({ ...e })));
  const cats = categoryList(MINI, groups);
  assert.match(cats.find((c) => c.key === 'sections').intro, /has: `YOUR_HANDLE`\.$/);
  const page = categoryPage(MINI, cats.find((c) => c.key === 'headers'), groups.headers);
  assert.match(page, /\[X\]\(#x\) · \[X\]\(#x-1\)/, 'duplicate names get numbered anchors');
  assert.match(page, /Customize it on the \[gallery site\]\(https:\/\/pages\.example\/#header-x\)/);
  assert.match(page, /^<!-- Generated by scripts\/build\.mjs/);
  const index = readmeIndex(MINI, groups, elements.length);
  assert.match(index, /\[Languages\]\(elements\/badges\/languages\.md\) \(2\)/);
  assert.match(index, /10 elements in total/);
});

test('every element id in the real catalog is unique', () => {
  const { elements } = buildElements(C, { render: () => '', read: () => '', write: () => {}, generators: new Proxy({}, { get: () => () => '<svg></svg>' }), themes: { night: {}, paper: {}, blueprint: {} } });
  const ids = elements.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, `duplicates: ${ids.filter((id, i) => ids.indexOf(id) !== i)}`);
});
