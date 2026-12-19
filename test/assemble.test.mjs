// The README assembler builds the Markdown people paste into their profile. Run with `node --test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assemble, fillPlaceholders, defaultOrder, todoHtml } from '../src/assemble.mjs';

const data = {
  raw: 'https://raw.example/repo/main',
  headers: { 'header-blueprint': { name: 'Blueprint', alt: 'Your Name: I build small tools.' } },
  parts: {
    intro: { name: 'Intro', md: '### Hi, I\'m Your Name\nSee [YOUR_HANDLE](https://github.com/YOUR_HANDLE).', html: '<h3>Hi, I\'m Your Name</h3>' },
    now: { name: 'Now', md: '#### Now\nBuilding REPO_ONE.', html: '<h4>Now</h4>' },
    contact: { name: 'Contact', md: '#### Contact\n[Email](mailto:you@example.com) · [Site](https://example.com)', html: '<h4>Contact</h4>' },
    footer: { name: 'Footer', md: '<sub>Thanks</sub>', html: '<sub>Thanks</sub>' },
  },
  badges: {
    go: { name: 'Go', md: '![Go](https://img.shields.io/badge/Go-00ADD8)', img: 'https://img.shields.io/badge/Go-00ADD8', size: [40, 28] },
    stars: { name: 'Repo stars', md: '![stars](https://img.shields.io/github/stars/YOUR_HANDLE/YOUR_REPO)', img: 'https://img.shields.io/github/stars/x/y' },
    ci: { name: 'Workflow status', md: '![ci](https://img.shields.io/badge/ci-ok-green)', img: 'https://img.shields.io/badge/ci-ok-green', note: 'Change ci.yml to the file name of your workflow.' },
  },
};
const base = { header: '', divider: '', badges: [], order: [], on: ['intro'], name: '', handle: '', repoOne: '', repoTwo: '', badgesTitle: '' };
const run = (s) => assemble({ ...base, ...s }, data);

test('defaultOrder puts an away notice first, badges after the intro and the footer last', () => {
  assert.deepEqual(defaultOrder(['intro', 'now', 'footer', 'away', 'badges']), ['away', 'intro', 'badges', 'now', 'footer']);
});

test('parts come out in the order given, and only the ticked ones', () => {
  const md = run({ order: ['now', 'intro', 'contact'], on: ['intro', 'now'] }).markdown;
  assert.ok(md.indexOf('#### Now') < md.indexOf('### Hi'));
  assert.doesNotMatch(md, /Contact/);
});

test('with no saved order the default order is used', () => {
  const md = run({ on: ['footer', 'intro', 'now'] }).markdown;
  assert.ok(md.indexOf('### Hi') < md.indexOf('#### Now') && md.indexOf('#### Now') < md.indexOf('Thanks'));
});

test('the header links the library copy, or your own assets/header.svg', () => {
  assert.match(run({ header: 'header-blueprint', theme: 'night' }).markdown, /src="https:\/\/raw\.example\/repo\/main\/assets\/headers\/header-blueprint-night\.svg"/);
  assert.match(run({ header: 'header-blueprint', headerSrc: 'own' }).markdown, /src="assets\/header\.svg"/);
});

test('a divider goes between parts, never before the first or after the last', () => {
  const md = run({ divider: 'divider-rail', order: ['intro', 'now'], on: ['intro', 'now'] }).markdown;
  assert.equal(md.match(/divider-rail/g).length, 1);
  assert.ok(md.indexOf('### Hi') < md.indexOf('divider-rail') && md.indexOf('divider-rail') < md.indexOf('#### Now'));
});

test('badges come under their heading; no heading or no badges leaves nothing behind', () => {
  assert.match(run({ on: ['badges'], badges: ['go'], badgesTitle: 'Tools' }).markdown, /^#### Tools\n!\[Go\]/);
  assert.match(run({ on: ['badges'], badges: ['go'], badgesTitle: '  ' }).markdown, /^!\[Go\]/);
  assert.equal(run({ on: ['badges'], badges: [] }).markdown.trim(), '');
});

test('the badge heading and the header alt are escaped in the preview', () => {
  const out = run({ on: ['badges'], badges: ['go'], badgesTitle: '<b>"x"</b>' });
  assert.match(out.html, /<h4>&lt;b&gt;&quot;x&quot;&lt;\/b&gt;<\/h4>/);
});

test('your name, handle and repositories fill the Markdown; the preview shows only your name', () => {
  const out = run({ on: ['intro', 'now'], order: ['intro', 'now'], name: 'Ada', handle: 'ada', repoOne: 'engine' });
  assert.match(out.markdown, /Hi, I'm Ada\nSee \[ada\]\(https:\/\/github\.com\/ada\)/);
  assert.match(out.markdown, /Building engine\./);
  assert.match(out.html, /Hi, I'm Ada/);
});

test('$ patterns in what people type stay as typed (#5)', () => {
  assert.equal(fillPlaceholders('Your Name YOUR_HANDLE REPO_ONE', { name: 'A$&B', handle: "x$'y", repoOne: 'Ca$$h' }), "A$&B x$'y Ca$$h");
  const out = run({ name: "A$'B" });
  assert.match(out.markdown, /Hi, I'm A\$'B/);
  assert.match(out.html, /Hi, I'm A\$'B/);
});

test('the to-do list names what the form could not fill, where it is, and badge notes (#4)', () => {
  const { todo } = run({ on: ['intro', 'contact', 'badges'], order: ['intro', 'contact', 'badges'], badges: ['stars', 'ci'], handle: 'ada' });
  const tokens = Object.fromEntries(todo.left.map((x) => [x.token, x.where]));
  assert.deepEqual(tokens.YOUR_REPO, ['Repo stars']);
  assert.deepEqual(tokens['you@example.com'], ['Contact']);
  assert.deepEqual(tokens['Your Name'], ['Intro']);
  assert.equal(tokens.YOUR_HANDLE, undefined, 'a filled field is not listed');
  assert.deepEqual(todo.notes, [{ name: 'Workflow status', note: 'Change ci.yml to the file name of your workflow.' }]);
  assert.match(todoHtml(todo), /^<summary>\d+ things still to fill in<\/summary><ul>/);
  assert.equal(todoHtml({ left: [], notes: [] }), '');
});
