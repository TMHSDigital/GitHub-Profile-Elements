#!/usr/bin/env node
// Serves the gallery the way GitHub Pages does: site/ at the root and assets/ at /assets/.
// Usage: node scripts/serve.mjs [port]   (default 8080)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain' };

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const base = path.startsWith('/assets/') ? ROOT : join(ROOT, 'site');
  // The social preview source lives in scripts/ so it is not deployed.
  const file = path === '/social-preview.html' ? join(ROOT, 'scripts/social-preview.html') : normalize(join(base, path));
  if (!file.startsWith(base) && path !== '/social-preview.html') { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(file)).isFile()) throw new Error();
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    res.end(await readFile(join(ROOT, 'site/404.html')).catch(() => 'Not found'));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`gallery at http://127.0.0.1:${PORT}/`));
