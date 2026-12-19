#!/usr/bin/env node
// Checks the GitHub Actions the workflows use. Every `uses:` must be pinned to a full commit SHA, with
// its release tag in a comment (`uses: actions/checkout@<sha> # v7.0.1`), so a moved tag can't change
// what runs. With --updates it also asks GitHub for each action's latest release and prints a warning
// for every pin that is behind (CI does this in the weekly run), in place of a bot opening pull requests.
// Usage: node scripts/actions.mjs [--updates]
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.github', 'workflows');

// Every `uses:` line in the workflow files: { file, line, action, ref, tag }.
export function pins(files) {
  const out = [];
  for (const [file, text] of files) {
    text.split('\n').forEach((l, i) => {
      const m = l.match(/^\s*(?:-\s*)?uses:\s*([^@\s#]+)(?:@(\S+))?(?:\s+#\s*(\S+))?/);
      if (m) out.push({ file, line: i + 1, action: m[1], ref: m[2], tag: m[3] });
    });
  }
  return out;
}

// What is wrong with one pin, or '' when it is pinned properly.
export function pinProblem(p) {
  if (p.action.startsWith('./')) return ''; // a local action is part of this repository
  if (!/^[0-9a-f]{40}$/.test(p.ref || '')) return `${p.action}@${p.ref} is not pinned to a commit SHA`;
  if (!p.tag) return `${p.action} has no "# vX.Y.Z" comment naming the release its SHA belongs to`;
  return '';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f)).map((f) => [`.github/workflows/${f}`, readFileSync(join(DIR, f), 'utf8')]);
  const all = pins(files);
  let bad = 0;
  for (const p of all) {
    const why = pinProblem(p);
    if (why) { bad++; console.log(`::error file=${p.file},line=${p.line}::${why}`); }
  }
  if (process.argv.includes('--updates')) {
    const headers = { 'user-agent': 'profile-elements-check', accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
    const latest = {};
    for (const p of all.filter((x) => !x.action.startsWith('./') && x.tag)) {
      const repo = p.action.split('/').slice(0, 2).join('/');
      latest[repo] ??= await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers, signal: AbortSignal.timeout(30000) })
        .then((r) => (r.ok ? r.json() : null)).then((j) => j?.tag_name).catch(() => undefined);
      const now = latest[repo];
      if (!now) console.log(`::warning file=${p.file},line=${p.line}::Could not read the latest release of ${repo}`);
      else if (now !== p.tag) console.log(`::warning file=${p.file},line=${p.line}::${p.action} ${p.tag} is pinned; ${now} is out (https://github.com/${repo}/releases/tag/${now}). Pin the new release's commit SHA.`);
    }
  }
  console.log(`${all.length} action pins, ${bad} not pinned to a SHA`);
  process.exit(bad ? 1 : 0);
}
