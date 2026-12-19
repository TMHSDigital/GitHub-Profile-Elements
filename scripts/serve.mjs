#!/usr/bin/env node
// Serves the gallery the way GitHub Pages does: site/ at the root and assets/ at /assets/.
// Usage: node scripts/serve.mjs [port]   (default 8080)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain' };

// What a request maps to: { file } to serve, or { status } to answer with. Only requests addressed to
// this server by name are answered, and only files inside site/ or assets/ are served.
export function route(url, host, port, root = ROOT) {
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return { status: 403 };
  let path;
  try { path = decodeURIComponent(new URL(url, 'http://x').pathname); } catch { return { status: 400 }; }
  if (path.includes('\0')) return { status: 400 };
  // The social preview source lives in scripts/ so it is not deployed.
  if (path === '/social-preview.html') return { file: join(root, 'scripts', 'social-preview.html') };
  if (path.endsWith('/')) path += 'index.html';
  const inAssets = path.startsWith('/assets/');
  const base = join(root, inAssets ? 'assets' : 'site');
  const file = resolve(base, '.' + (inAssets ? path.slice('/assets'.length) : path));
  return file.startsWith(base + sep) ? { file } : { status: 403 };
}

export function serve(port, root = ROOT) {
  return createServer(async (req, res) => {
    const { file, status } = route(req.url, req.headers.host, port, root);
    if (status) { res.writeHead(status).end(); return; }
    try {
      if (!(await stat(file)).isFile()) throw new Error();
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
      res.end(await readFile(join(root, 'site', '404.html')).catch(() => 'Not found'));
    }
  }).listen(port, '127.0.0.1');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 8080;
  serve(port).on('listening', () => console.log(`gallery at http://127.0.0.1:${port}/`));
}
