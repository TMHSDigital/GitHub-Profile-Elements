// Assembles a whole profile README from parts of the library.
// Shared by scripts/site.mjs (to pre-render the default README into assemble.html)
// and by the README assembler page in the browser (copied to site/assemble-lib.js).

export const DEFAULT_STATE = {
  name: '',
  handle: '',
  repoOne: '',
  repoTwo: '',
  header: 'header-blueprint',
  theme: 'night',
  headerSrc: 'library',
  divider: '',
  badgesTitle: 'Tools I use',
  badges: ['languages-typescript', 'languages-go', 'tools-postgresql', 'tools-docker', 'tools-neovim'],
  order: [],
  on: ['intro', 'badges', 'now', 'stats', 'contact', 'footer'],
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The order every part starts in: the catalog's, with an away notice first (it is news), your badges
// after the intro and the footer last.
export function defaultOrder(partIds) {
  const ids = partIds.filter((id) => id !== 'footer' && id !== 'badges' && id !== 'away');
  const at = ids.indexOf('intro') + 1;
  return [...(partIds.includes('away') ? ['away'] : []), ...ids.slice(0, at), 'badges', ...ids.slice(at), ...(partIds.includes('footer') ? ['footer'] : [])];
}

// Replacements are functions, so `$&`, `$'` and `$$` in what someone types stay as typed instead of
// being read as String.replace patterns.
export function fillPlaceholders(md, s) {
  let out = md;
  if (s.handle) out = out.replace(/YOUR_HANDLE/g, () => s.handle.trim());
  if (s.repoOne) out = out.replace(/REPO_ONE/g, () => s.repoOne.trim());
  if (s.repoTwo) out = out.replace(/REPO_TWO/g, () => s.repoTwo.trim());
  if (s.name) out = out.replace(/Your Name/g, () => s.name.trim());
  return out;
}

// Placeholders the form above cannot fill, and what goes in their place. Checked against the
// finished Markdown, so the ones the form did fill drop out of the list.
const LEFTOVERS = [
  [/Your Name/, 'Your Name', 'fill in Name above'],
  [/YOUR_HANDLE/, 'YOUR_HANDLE', 'fill in GitHub handle above'],
  [/REPO_ONE/, 'REPO_ONE', 'fill in First repository above'],
  [/REPO_TWO/, 'REPO_TWO', 'fill in Second repository above'],
  [/YOUR_REPO/, 'YOUR_REPO', 'the name of the repository the badge is about'],
  [/YOUR_PACKAGE/, 'YOUR_PACKAGE', 'your package name on that registry'],
  [/YOUR_IMAGE/, 'YOUR_IMAGE', 'your image name on Docker Hub'],
  [/YOUR_ID/, 'YOUR_ID', 'your ID on that site, from the address of your profile there'],
  [/YOUR_INVITE/, 'YOUR_INVITE', 'your invite code'],
  [/you@example\.com/, 'you@example.com', 'your email address'],
  // These two are kinds of text rather than one token, so the list names them in words.
  [/https?:\/\/(?:[\w-]+\.)*example(?:\.com)?\b/, 'Example links', 'links to your own pages', true],
  [/\[[a-z][^\]\n]{2,60}\](?!\()/, 'Text in [brackets]', 'your own words', true],
];

// What is still to do in a README made of these pieces ({ name, md }): the placeholders left in it,
// each with the pieces it appears in, and the catalog's notes on the chosen badges.
function todoFor(pieces, s) {
  const filled = pieces.map((p) => ({ ...p, md: fillPlaceholders(p.md, s) }));
  const left = LEFTOVERS.map(([re, token, hint, words]) => ({ token, hint, words, where: filled.filter((p) => re.test(p.md)).map((p) => p.name) }))
    .filter((x) => x.where.length);
  const notes = pieces.filter((p) => p.note).map((p) => ({ name: p.name, note: p.note }));
  return { left, notes };
}

// The "Still to fill in" list under the README, as HTML. Empty when there is nothing to do.
export function todoHtml({ left, notes }) {
  const n = left.length + notes.length;
  if (!n) return '';
  const items = [
    ...left.map((x) => `<li>${x.words ? esc(x.token) : `<code>${esc(x.token)}</code>`}: ${esc(x.hint)}. <span class="asm-todo-where">In ${esc(x.where.join(', '))}.</span></li>`),
    ...notes.map((x) => `<li><strong>${esc(x.name)}</strong>: ${esc(x.note)}</li>`),
  ];
  return `<summary>${n} ${n === 1 ? 'thing' : 'things'} still to fill in</summary><ul>${items.join('')}</ul>`;
}

// data: { raw, headers: {id: {alt}}, parts: {id: {name, md, html}}, badges: {id: {name, md, img, note?}} }
export function assemble(state, data) {
  const s = { ...DEFAULT_STATE, ...state };
  const order = s.order && s.order.length ? s.order : defaultOrder(Object.keys(data.parts).concat('badges'));
  const on = new Set(s.on);
  const md = [], html = [];
  const pieces = []; // { name, md, note? } for the to-do list

  if (s.header && data.headers[s.header]) {
    const file = `assets/headers/${s.header}-${s.theme}.svg`;
    const src = s.headerSrc === 'own' ? 'assets/header.svg' : `${data.raw}/${file}`;
    const alt = data.headers[s.header].alt;
    md.push(`<img src="${src}" width="100%" alt="${esc(alt)}">`);
    pieces.push({ name: 'Header', md: md[md.length - 1] });
    html.push(`<p><img src="${file}" width="100%" alt="${esc(alt)}" style="aspect-ratio:4/1;height:auto"></p>`);
  }

  const body = [];
  for (const id of order) {
    if (!on.has(id)) continue;
    if (id === 'badges') {
      const picked = s.badges.map((b) => data.badges[b]).filter(Boolean);
      if (!picked.length) continue;
      for (const b of picked) pieces.push({ name: b.name, md: b.md, note: b.note });
      const title = s.badgesTitle.trim();
      body.push({
        md: `${title ? `#### ${title}\n` : ''}${picked.map((b) => b.md).join('\n')}`,
        html: `${title ? `<h4>${esc(title)}</h4>` : ''}<p>${picked.map((b) => `<img src="${esc(b.img)}" alt="${esc(b.name)}"${b.size ? ` width="${b.size[0]}" height="${b.size[1]}"` : ' height="28"'} loading="lazy">`).join(' ')}</p>`,
      });
    } else if (data.parts[id]) {
      body.push(data.parts[id]);
      pieces.push({ name: data.parts[id].name, md: data.parts[id].md });
    }
  }

  const rule = s.divider ? {
    md: `<img src="${data.raw}/assets/dividers/${s.divider}.svg" width="100%" alt="">`,
    html: `<p><img src="assets/dividers/${s.divider}.svg" width="100%" alt="" style="aspect-ratio:30/1;height:auto"></p>`,
  } : null;
  body.forEach((part, i) => {
    if (i > 0 && rule) { md.push(rule.md); html.push(rule.html); }
    md.push(part.md);
    html.push(part.html);
  });

  // The preview keeps the sample account in cards and links, but shows your name in the text.
  const preview = html.join('\n');
  return {
    markdown: `${fillPlaceholders(md.join('\n\n'), s)}\n`,
    html: s.name.trim() ? preview.replace(/Your Name/g, () => esc(s.name.trim())) : preview,
    todo: todoFor(pieces, s),
  };
}
