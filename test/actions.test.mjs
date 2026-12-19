import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pins, pinProblem } from '../scripts/actions.mjs';

const SHA = '3d3c42e5aac5ba805825da76410c181273ba90b1';

test('reads uses: lines with their SHA and release comment', () => {
  const [p] = pins([['w.yml', `steps:\n      - uses: actions/checkout@${SHA} # v7.0.1\n`]]);
  assert.deepEqual(p, { file: 'w.yml', line: 2, action: 'actions/checkout', ref: SHA, tag: 'v7.0.1' });
  assert.equal(pinProblem(p), '');
});

test('a tag, a branch or a missing release comment is a problem', () => {
  const list = pins([['w.yml', `- uses: actions/checkout@v7\n- uses: actions/setup-node@main\n  uses: actions/deploy-pages@${SHA}\n- uses: ./local-action\n`]]);
  assert.equal(list.length, 4);
  assert.match(pinProblem(list[0]), /not pinned/);
  assert.match(pinProblem(list[1]), /not pinned/);
  assert.match(pinProblem(list[2]), /no "# vX\.Y\.Z" comment/);
  assert.equal(pinProblem(list[3]), '');
});

test('every action in this repository is pinned', () => {
  const dir = new URL('../.github/workflows/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.yml')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]);
  const list = pins(files);
  assert.ok(list.length >= 4);
  assert.deepEqual(list.map(pinProblem).filter(Boolean), []);
});
