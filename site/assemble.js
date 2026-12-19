// README assembler: the page arrives with the default README already rendered.
// This script loads the parts (assemble.json) and rebuilds the README as you change the form.
import { assemble, todoHtml, DEFAULT_STATE, defaultOrder } from './assemble-lib.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const form = $('#asm-form');
const partsList = $('#parts');
const KEY = 'gpe-readme';

/* ---------- small helpers ---------- */
const toast = $('#toast');
let toastTimer;
function say(msg) {
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
}
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  n.append(...kids);
  return n;
}

/* ---------- stage (GitHub light or dark) ---------- */
function setStage(stage, persist = true) {
  document.documentElement.dataset.stage = stage;
  for (const b of $$('[data-stage-set]')) b.setAttribute('aria-pressed', String(b.dataset.stageSet === stage));
  for (const s of $$('source[data-scheme]')) s.media = s.dataset.scheme === stage ? 'all' : 'not all';
  if (persist) try { localStorage.setItem('gpe-stage', stage); } catch {}
}
for (const b of $$('[data-stage-set]')) b.addEventListener('click', () => setStage(b.dataset.stageSet));
setStage(document.documentElement.dataset.stage || 'light', false);

/* ---------- preview or Markdown ---------- */
for (const b of $$('[data-view]')) {
  b.addEventListener('click', () => {
    for (const x of $$('[data-view]')) x.setAttribute('aria-pressed', String(x === b));
    const md = b.dataset.view === 'markdown';
    $('#asm-md').hidden = !md;
    $('#asm-preview').hidden = md;
  });
}

/* ---------- state ---------- */
let data = null;
const state = { ...DEFAULT_STATE, badges: [...DEFAULT_STATE.badges], on: [...DEFAULT_STATE.on] };

function readForm() {
  for (const name of ['name', 'handle', 'repoOne', 'repoTwo', 'badgesTitle']) state[name] = form.elements[name].value;
  state.header = form.elements.header.value;
  state.divider = form.elements.divider.value;
  state.theme = form.elements.theme.value;
  state.headerSrc = form.elements.headerSrc.value;
  state.order = $$('.part', partsList).map((li) => li.dataset.id);
  state.on = $$('.part', partsList).filter((li) => $('input', li).checked).map((li) => li.dataset.id);
}

// A saved order, with any part it doesn't know (one added to the catalog since it was saved) put
// where the default order has it: right after the closest part before it that is already placed.
function mergeOrder(saved, all) {
  const def = defaultOrder(all);
  const out = (Array.isArray(saved) ? saved : []).filter((id, i, a) => all.includes(id) && a.indexOf(id) === i);
  def.forEach((id, i) => {
    if (out.includes(id)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) { const k = out.indexOf(def[j]); if (k >= 0) { at = k + 1; break; } }
    out.splice(at, 0, id);
  });
  return out;
}

function writeForm() {
  for (const name of ['name', 'handle', 'repoOne', 'repoTwo', 'badgesTitle', 'header', 'divider']) form.elements[name].value = state[name];
  for (const r of form.elements.theme) r.checked = r.value === state.theme;
  for (const r of form.elements.headerSrc) r.checked = r.value === state.headerSrc;
  const rows = Object.fromEntries($$('.part', partsList).map((li) => [li.dataset.id, li]));
  for (const id of mergeOrder(state.order, Object.keys(rows))) partsList.append(rows[id]);
  for (const li of Object.values(rows)) $('input', li).checked = state.on.includes(li.dataset.id);
  renderChosen();
}

let markdown = $('#asm-md code').textContent;
let frame;
function update() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    readForm();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    if (!data) return;
    const out = assemble(state, data);
    markdown = out.markdown;
    $('#asm-md code').textContent = markdown;
    // Rewritten only when it changes (a handle, for one, isn't in the preview): replacing it reloads
    // every image and restarts the animated SVGs.
    if (out.html !== previewHtml) {
      previewHtml = out.html;
      $('#asm-preview .markdown-body').innerHTML = out.html; // built from this site's own pre-rendered parts
      setStage(document.documentElement.dataset.stage || 'light', false);
    }
    showTodo(out.todo);
  });
}
let previewHtml = null;
// "Still to fill in": rewritten only when it changes, so an open list stays open as you type.
const todoBox = $('#asm-todo');
function showTodo(todo) {
  const html = todoHtml(todo);
  if (html !== todoBox.innerHTML) todoBox.innerHTML = html;
  todoBox.hidden = !html;
}
todoBox.hidden = !todoBox.innerHTML.trim();
form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', (ev) => ev.preventDefault());

/* ---------- ordering ---------- */
partsList.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-move]');
  if (!btn) return;
  const li = btn.closest('.part');
  const dir = Number(btn.dataset.move);
  const sibling = dir < 0 ? li.previousElementSibling : li.nextElementSibling;
  if (!sibling) return;
  if (dir < 0) sibling.before(li); else sibling.after(li);
  btn.focus();
  const pos = $$('.part', partsList).indexOf(li) + 1;
  $('#move-status').textContent = `${$('.part-name', li).textContent} moved to position ${pos} of ${partsList.children.length}.`;
  update();
});

/* ---------- badges ---------- */
const results = $('#badge-results');
const chosen = $('#badge-chosen');
function renderChosen() {
  if (!data) return;
  chosen.replaceChildren(...state.badges.filter((id) => data.badges[id]).map((id) => el('li', {},
    el('span', {}, data.badges[id].name),
    el('button', { type: 'button', class: 'chip-x', 'data-remove': id, 'aria-label': `Remove ${data.badges[id].name}` }, '×'))));
}
function search() {
  const q = $('#badge-q').value.trim().toLowerCase();
  if (!data || !q) { results.replaceChildren(); return; }
  const hits = Object.entries(data.badges)
    .filter(([id, b]) => !state.badges.includes(id) && b.name.toLowerCase().includes(q))
    .sort(([, a], [, b]) => a.name.toLowerCase().indexOf(q) - b.name.toLowerCase().indexOf(q))
    .slice(0, 10);
  results.replaceChildren(...(hits.length
    ? hits.map(([id, b]) => el('li', {}, el('button', { type: 'button', class: 'btn btn-sm', 'data-add': id, 'aria-label': `Add ${b.name}, from ${b.cat}` }, `Add ${b.name}`, el('span', { class: 'cat', 'aria-hidden': 'true' }, b.cat))))
    : [el('li', { class: 'none' }, 'No badge by that name. The badge maker on the catalog page can make one.')]));
}
$('#badge-q').addEventListener('input', search);
results.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-add]');
  if (!b) return;
  state.badges.push(b.dataset.add);
  const row = $('.part[data-id="badges"] input', partsList);
  if (row && !row.checked) row.checked = true;
  renderChosen();
  search();
  say(`Added ${data.badges[b.dataset.add].name}`);
  ($('[data-add]', results) || $('#badge-q')).focus();
  update();
});
chosen.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-remove]');
  if (!b) return;
  const i = state.badges.indexOf(b.dataset.remove);
  if (i >= 0) state.badges.splice(i, 1);
  const name = data ? data.badges[b.dataset.remove].name : 'badge';
  renderChosen();
  search();
  say(`Removed ${name}`);
  // Keep focus where it was: on the badge that took the removed one's place, or the one before it.
  const left = $$('[data-remove]', chosen);
  (left[Math.min(i, left.length - 1)] || $('#badge-q')).focus();
  update();
});

/* ---------- copy and download ---------- */
$('#asm-copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(markdown); } catch {
    const ta = el('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' });
    ta.value = markdown;
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  say('Copied README Markdown');
});
$('#asm-download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
  const a = el('a', { href: url, download: 'README.md' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  say('Downloaded README.md');
});

/* ---------- start ---------- */
fetch('assemble.json').then((r) => r.json()).then((json) => {
  data = json;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (saved && typeof saved === 'object') {
    Object.assign(state, saved);
    if (!Array.isArray(state.badges)) state.badges = [...DEFAULT_STATE.badges];
    writeForm();
  } else {
    renderChosen();
  }
  update();
}).catch(() => say('Could not load the parts list. Reload the page to try again.'));
