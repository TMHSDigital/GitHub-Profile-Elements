import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve, sep } from 'node:path';
import { route } from '../scripts/serve.mjs';

const root = resolve('/repo');
const at = (url, host = '127.0.0.1:8080') => route(url, host, 8080, root);

test('maps the site and assets the way GitHub Pages lays them out', () => {
  assert.deepEqual(at('/'), { file: join(root, 'site', 'index.html') });
  assert.deepEqual(at('/assemble.html?x=1'), { file: join(root, 'site', 'assemble.html') });
  assert.deepEqual(at('/assets/headers/a%20b.svg'), { file: join(root, 'assets', 'headers', 'a b.svg') });
  assert.deepEqual(at('/social-preview.html'), { file: join(root, 'scripts', 'social-preview.html') });
  assert.deepEqual(at('/', 'localhost:8080'), { file: join(root, 'site', 'index.html') });
});

test('serves nothing outside site/ and assets/', () => {
  const inside = ({ file }) => [join(root, 'site'), join(root, 'assets')].some((d) => file?.startsWith(d + sep));
  for (const url of ['/assets/..%2fREADME.md', '/assets/..%2f.git%2fconfig', '/..%2fREADME.md', '/%2e%2e/README.md',
    '/assets/..%5cREADME.md', '/assets/..%2f..%2frepo-other%2fx', '/assets/%2e%2e%2fsite%2f..%2f..%2fx']) {
    const r = at(url);
    assert.ok(r.status === 403 || inside(r), `${url} -> ${JSON.stringify(r)}`);
  }
  assert.equal(at('/assets/..%2fREADME.md').status, 403);
});

test('answers bad requests instead of failing', () => {
  assert.deepEqual(at('/%E0'), { status: 400 });
  assert.deepEqual(at('/a%00.html'), { status: 400 });
});

test('answers only requests addressed to this server', () => {
  assert.deepEqual(at('/', 'example.com'), { status: 403 });
  assert.deepEqual(at('/', '127.0.0.1:9999'), { status: 403 });
  assert.deepEqual(route('/', undefined, 8080, root), { status: 403 });
});
