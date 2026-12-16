import { GENERATORS, DEFAULTS, THEMES } from './svg.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null) el.append(kid);
  return el;
};

const data = await (await fetch('data.json')).json();

// This repo's own SVGs: served next to the site on Pages, from ../assets when run from a checkout.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const ASSET_BASE = LOCAL ? '../assets/' : 'assets/';
const local = (url) => (url && url.startsWith(`${data.raw}/assets/`) ? ASSET_BASE + url.slice(data.raw.length + 8) : url);

const state = {
  stage: localStorage.getItem('gpe-stage') || 'light',
  style: localStorage.getItem('gpe-style') || 'for-the-badge',
  filter: '',
};

/* ---------- copy + toast ---------- */

const toast = $('#toast');
let toastTimer;
function say(msg) {
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
}
async function copy(text, what, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' });
    ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  say(`Copied ${what}`);
  if (btn) {
    btn.classList.add('copied');
    const old = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => { btn.classList.remove('copied'); btn.textContent = old; }, 1400);
  }
}

/* ---------- badge style ---------- */

const restyle = (url) => {
  if (!url || !url.startsWith('https://img.shields.io/')) return url;
  const u = new URL(url);
  u.searchParams.set('style', state.style);
  return u.toString().replace(/%2C/g, ',');
};
const restyleText = (text) => text.replace(/https:\/\/img\.shields\.io\/[^\s")<]+/g, (m) => restyle(m.replace(/&amp;/g, '&')).replace(/&/g, text.includes('&amp;') ? '&amp;' : '&'));

/* ---------- catalog ---------- */

const shelves = $('#shelves');
const indexList = $('#index-list');
const tiles = [];

const byCat = {};
for (const e of data.elements) (byCat[e.category] ||= []).push(e);

const GROUP_OF = { languages: 'Badges', frameworks: 'Badges', tools: 'Badges', socials: 'Badges', status: 'Badges' };
let lastGroup = null;
for (const cat of data.categories) {
  const list = byCat[cat.key] || [];
  const group = GROUP_OF[cat.key];
  if (group && group !== lastGroup) indexList.append(h('li', { class: 'index-group', text: group }));
  lastGroup = group || null;
  indexList.append(h('li', { class: group ? 'index-sub' : '' }, h('a', { href: `#${cat.key}` }, h('span', { text: shortTitle(cat) }), h('span', { class: 'count', text: list.length }))));

  const shelf = h('section', { class: `shelf shelf-${kindOf(list)}`, id: cat.key, 'aria-labelledby': `${cat.key}-h` },
    h('header', { class: 'shelf-head' },
      h('h2', { id: `${cat.key}-h`, text: cat.title }),
      h('p', { html: null }, ...inlineMd(cat.intro))),
  );
  const grid = h('div', { class: 'grid' });
  for (const e of list) {
    const tile = makeTile(e);
    tiles.push({ e, tile });
    grid.append(tile);
  }
  shelf.append(grid, h('p', { class: 'empty', hidden: true, text: 'Nothing here matches the filter. Clear it to see this shelf again.' }));
  shelves.append(shelf);
}

function shortTitle(cat) {
  return { languages: 'Languages', frameworks: 'Frameworks', tools: 'Tools', socials: 'Socials', status: 'Status', cards: 'Stats cards', headers: 'Headers', dividers: 'Dividers', animated: 'Animated', sections: 'Sections', layouts: 'Layouts' }[cat.key] || cat.title;
}
function kindOf(list) { return list[0]?.kind || 'misc'; }

// Tiny inline markdown for intros: `code` and [text](url).
function inlineMd(text) {
  const out = [];
  const re = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;
  let i = 0, m;
  while ((m = re.exec(text))) {
    out.push(text.slice(i, m.index));
    if (m[1]) out.push(h('code', { text: m[1] }));
    else out.push(h('a', { href: m[3], text: m[2] }));
    i = re.lastIndex;
  }
  out.push(text.slice(i));
  return out;
}

function makeTile(e) {
  if (e.kind === 'badge') return badgeTile(e);
  if (e.kind === 'block' || e.kind === 'layout') return blockTile(e);
  return imageTile(e);
}

function badgeTile(e) {
  const img = h('img', { src: restyle(e.preview), alt: e.name, loading: 'lazy', decoding: 'async' });
  const tile = h('article', { class: 'tile tile-badge', id: e.id, 'data-name': e.name.toLowerCase() },
    h('div', { class: 'stage', 'data-stage': true }, img),
    h('div', { class: 'tile-foot' },
      h('h3', { text: e.name }),
      e.live ? h('span', { class: 'tag', title: 'Reads live data from GitHub', text: 'live' }) : null,
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': `Copy Markdown for ${e.name}`, onclick: (ev) => copy(restyleText(e.markdown), `Markdown for ${e.name}`, ev.currentTarget), text: 'Markdown' }),
        h('button', { type: 'button', class: 'btn btn-sm btn-quiet', 'aria-label': `Copy HTML for ${e.name}`, onclick: (ev) => copy(restyleText(e.html), `HTML for ${e.name}`, ev.currentTarget), text: 'HTML' }))),
    e.note ? h('p', { class: 'note', text: e.note }) : null);
  tile._restyle = () => { img.src = restyle(e.preview); };
  return tile;
}

function imageTile(e) {
  const themes = e.themes || [];
  let current = themes[0];
  const img = h('img', { src: local(e.preview), alt: e.name, loading: 'lazy', decoding: 'async' });
  if (e.width) img.style.maxWidth = `${e.width}px`;
  const snippet = () => (current ? e.markdown.replace(themes[0].url, current.url) : e.markdown);
  const code = h('code', { text: snippet() });
  const chips = themes.length > 1 ? h('div', { class: 'chips', role: 'radiogroup', 'aria-label': `${e.name} theme` },
    themes.map((t, i) => h('button', {
      type: 'button', role: 'radio', class: 'chip', 'aria-checked': String(i === 0),
      onclick: (ev) => {
        current = t; img.src = local(t.url); code.textContent = snippet();
        ev.currentTarget.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-checked', String(c === ev.currentTarget)));
      },
    }, h('span', { class: 'swatch', style: `--a:${THEMES[t.theme].bg};--b:${THEMES[t.theme].accent}` }), t.theme))) : null;
  return h('article', { class: `tile tile-image tile-${e.category}`, id: e.id, 'data-name': `${e.name} ${e.service || ''} ${e.blurb || ''}`.toLowerCase() },
    h('div', { class: 'stage', 'data-stage': true }, img),
    h('div', { class: 'tile-body' },
      h('div', { class: 'tile-title' }, h('h3', { text: e.name }), chips),
      e.blurb ? h('p', { class: 'blurb', text: e.blurb }) : null,
      e.service ? h('p', { class: 'blurb' }, 'Served by ', h('a', { href: e.serviceUrl, text: e.service }), '. Public instance; you can deploy your own.') : null,
      h('pre', { class: 'snippet' }, code),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn btn-sm', onclick: (ev) => copy(snippet(), `snippet for ${e.name}`, ev.currentTarget), text: 'Copy snippet' }),
        e.custom ? h('button', { type: 'button', class: 'btn btn-sm btn-quiet', onclick: () => openBuilder(e.id, current?.theme), text: 'Put my text in it' }) : null,
        !e.custom && themes.length ? h('a', { class: 'btn btn-sm btn-quiet', href: local(current.url), download: `${e.id}.svg`, text: 'Download' }) : null)));
}

function blockTile(e) {
  const body = h('div', { class: 'markdown-body' });
  body.innerHTML = rewriteRendered(e.rendered);
  const src = h('details', { class: 'source' }, h('summary', { text: 'Show source' }), h('pre', { class: 'snippet' }, h('code', { text: e.markdown })));
  return h('article', { class: `tile tile-block tile-${e.kind}`, id: e.id, 'data-name': `${e.name} ${e.blurb}`.toLowerCase() },
    h('div', { class: 'tile-body tile-body-top' },
      h('div', { class: 'tile-title' }, h('h3', { text: e.name }),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: (ev) => copy(e.markdown, `${e.name} ${e.kind === 'layout' ? 'layout' : 'section'}`, ev.currentTarget), text: 'Copy Markdown' })),
      h('p', { class: 'blurb', text: e.blurb })),
    h('div', { class: 'stage stage-doc', 'data-stage': true }, body),
    h('div', { class: 'tile-body' }, src));
}

function rewriteRendered(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  tpl.content.querySelectorAll('img').forEach((img) => { img.src = local(img.getAttribute('src')); img.loading = 'lazy'; });
  tpl.content.querySelectorAll('source').forEach((s) => {
    s.srcset = local(s.getAttribute('srcset'));
    const m = s.getAttribute('media') || '';
    if (/prefers-color-scheme/.test(m)) s.dataset.scheme = /dark/.test(m) ? 'dark' : 'light';
  });
  tpl.content.querySelectorAll('a[href^="#"]').forEach((a) => a.removeAttribute('href'));
  return tpl.innerHTML;
}

/* ---------- bench controls ---------- */

function applyStage() {
  document.body.dataset.stage = state.stage;
  document.querySelectorAll('[data-stage-set]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.stageSet === state.stage)));
  // <picture> sources follow the stage instead of the OS setting
  document.querySelectorAll('source[data-scheme]').forEach((s) => { s.media = s.dataset.scheme === state.stage ? 'all' : 'not all'; });
  localStorage.setItem('gpe-stage', state.stage);
}
document.querySelectorAll('[data-stage-set]').forEach((b) => b.addEventListener('click', () => { state.stage = b.dataset.stageSet; applyStage(); }));

const styleSel = $('#badge-style');
styleSel.value = state.style;
styleSel.addEventListener('change', () => {
  state.style = styleSel.value;
  localStorage.setItem('gpe-style', state.style);
  tiles.forEach(({ tile }) => tile._restyle?.());
  say(`Badges now use style=${state.style}`);
});

$('#filter').addEventListener('input', (ev) => {
  const q = ev.target.value.trim().toLowerCase();
  for (const { tile } of tiles) tile.hidden = q && !tile.dataset.name.includes(q);
  document.querySelectorAll('.shelf').forEach((s) => {
    const any = [...s.querySelectorAll('.tile')].some((t) => !t.hidden);
    s.querySelector('.empty').hidden = any;
    s.classList.toggle('is-empty', !any);
  });
});

/* ---------- builder ---------- */

const CUSTOM = data.elements.filter((e) => e.custom);
const FIELDS = {
  base: [['name', 'Name', 'text'], ['handle', 'GitHub handle', 'text'], ['tagline', 'One line about you', 'text']],
  'header-ledger': [['facts', 'Facts, one per line as label: value', 'pairs']],
  'header-spectrum': [['langs', 'Languages, one per line as name #color percent', 'langs']],
  'anim-typing': [['lines', 'Lines to type, one per line (up to four)', 'lines']],
  'anim-available': [['status', 'Status', 'text'], ['detail', 'Detail', 'text']],
  'anim-marquee': [['stack', 'Tools, comma separated', 'list']],
  'anim-equalizer': [['playingLabel', 'Label', 'text'], ['playing', 'What you are on', 'text']],
  'anim-progress': [['skills', 'Skills, one per line as name percent', 'skills']],
};
const usesBase = (id) => id.startsWith('header-');
const builder = { id: 'header-blueprint', theme: 'night', values: structuredClone(DEFAULTS) };

const designSel = $('#f-design');
const hdr = h('optgroup', { label: 'Headers' }), anim = h('optgroup', { label: 'Animated' });
for (const e of CUSTOM) (e.category === 'headers' ? hdr : anim).append(h('option', { value: e.id, text: e.name }));
designSel.append(hdr, anim);
designSel.addEventListener('change', () => { builder.id = designSel.value; renderFields(); renderBuilder(); });

function themeChoices() {
  const el = CUSTOM.find((e) => e.id === builder.id);
  return el.themes.map((t) => t.theme);
}

function renderThemes() {
  const row = $('#theme-row');
  row.replaceChildren(h('span', { class: 'field-label', text: 'Theme' }));
  const choices = themeChoices();
  if (!choices.includes(builder.theme)) builder.theme = choices[0];
  for (const th of choices) {
    row.append(h('button', {
      type: 'button', role: 'radio', class: 'chip', 'aria-checked': String(th === builder.theme),
      onclick: () => { builder.theme = th; renderThemes(); renderBuilder(); },
    }, h('span', { class: 'swatch', style: `--a:${THEMES[th].bg};--b:${THEMES[th].accent}` }), th));
  }
}

const toText = {
  text: (v) => v,
  lines: (v) => v.join('\n'),
  list: (v) => v.join(', '),
  pairs: (v) => v.map(([a, b]) => `${a}: ${b}`).join('\n'),
  langs: (v) => v.map(([n, c, p]) => `${n} #${c} ${p}`).join('\n'),
  skills: (v) => v.map(([n, p]) => `${n} ${p}`).join('\n'),
};
const fromText = {
  text: (s) => s,
  lines: (s) => s.split('\n').map((x) => x.trim()).filter(Boolean),
  list: (s) => s.split(',').map((x) => x.trim()).filter(Boolean),
  pairs: (s) => s.split('\n').map((l) => l.split(':')).filter((p) => p.length > 1).map(([a, ...b]) => [a.trim(), b.join(':').trim()]),
  langs: (s) => s.split('\n').map((l) => l.trim().match(/^(.+?)\s+#?([0-9a-f]{6})\s+(\d+(?:\.\d+)?)%?$/i)).filter(Boolean).map((m) => [m[1], m[2], Number(m[3])]),
  skills: (s) => s.split('\n').map((l) => l.trim().match(/^(.+?)\s+(\d+)%?$/)).filter(Boolean).map((m) => [m[1], Number(m[2])]),
};

function renderFields() {
  renderThemes();
  const list = [...(usesBase(builder.id) ? FIELDS.base : []), ...(FIELDS[builder.id] || [])];
  const box = $('#fields');
  box.replaceChildren(...list.map(([key, label, type]) => {
    const multi = !['text', 'list'].includes(type);
    const input = multi ? h('textarea', { rows: type === 'lines' ? 4 : 3, spellcheck: 'false' }) : h('input', { type: 'text', spellcheck: 'false' });
    input.value = toText[type](builder.values[key]);
    input.addEventListener('input', () => {
      const v = fromText[type](input.value);
      builder.values[key] = (Array.isArray(v) && !v.length) ? DEFAULTS[key] : v;
      if (type === 'text' && !input.value.trim()) builder.values[key] = DEFAULTS[key];
      renderBuilder();
    });
    return h('label', { class: 'field' }, h('span', { text: label }), input);
  }));
}

let svgText = '';
function renderBuilder() {
  svgText = GENERATORS[builder.id]({ ...builder.values, theme: builder.theme });
  const prev = $('#builder-preview');
  prev.innerHTML = '';
  const img = h('img', { alt: 'Live preview of your SVG', src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}` });
  prev.classList.toggle('is-header', builder.id.startsWith('header-'));
  prev.append(img);
  $('#b-path').textContent = `assets/${fileName()}`;
}
const fileName = () => `${builder.id.replace(/^anim-/, '')}.svg`;
const builderMarkdown = () => {
  const alt = builder.id.startsWith('header-') ? `${builder.values.name}: ${builder.values.tagline}` : (svgText.match(/aria-label="([^"]*)"/) || [])[1] || '';
  const width = builder.id.startsWith('header-') ? ' width="100%"' : '';
  return `<img src="./assets/${fileName()}"${width} alt="${alt.replace(/"/g, '&quot;')}">`;
};

$('#b-download').addEventListener('click', () => {
  const a = h('a', { href: URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' })), download: fileName() });
  document.body.append(a); a.click(); a.remove();
  say(`Downloaded ${fileName()}`);
});
$('#b-copy').addEventListener('click', (ev) => copy(builderMarkdown(), 'Markdown for your SVG', ev.currentTarget));

function openBuilder(id, theme) {
  builder.id = id;
  if (theme) builder.theme = theme;
  designSel.value = id;
  renderFields(); renderBuilder();
  $('#builder').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('#fields input, #fields textarea')?.focus({ preventScroll: true });
}

designSel.value = builder.id;
renderFields();
renderBuilder();
applyStage();

/* ---------- index highlight ---------- */

const links = new Map([...indexList.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
const io = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) {
    links.forEach((a) => a.removeAttribute('aria-current'));
    links.get(en.target.id)?.setAttribute('aria-current', 'true');
  }
}, { rootMargin: '-30% 0px -60% 0px' });
document.querySelectorAll('.shelf').forEach((s) => io.observe(s));

if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  const custom = CUSTOM.find((e) => e.id === location.hash.slice(1));
  if (custom) openBuilder(custom.id);
  else target?.scrollIntoView();
}
