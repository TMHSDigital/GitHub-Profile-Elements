// Shared by the gallery (app.js) and the README assembler (assemble.js): element lookups, the toast,
// copying to the clipboard, and the GitHub light or dark stage behind the previews.

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// A short message in the page's toast, which is also a live region for screen readers.
let toastTimer;
export function say(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
}

// Puts text on the clipboard, with the old textarea route where the Clipboard API is refused.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('aria-hidden', 'true');
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

// The previews sit on GitHub's light or dark background. <picture> sources in the templates follow the
// stage instead of the OS setting.
export function setStage(stage, persist = true) {
  document.documentElement.dataset.stage = stage;
  for (const b of $$('[data-stage-set]')) b.setAttribute('aria-pressed', String(b.dataset.stageSet === stage));
  for (const s of $$('source[data-scheme]')) s.media = s.dataset.scheme === stage ? 'all' : 'not all';
  if (persist) try { localStorage.setItem('gpe-stage', stage); } catch {}
}

// Wires the stage buttons and applies the stage the page head read from storage.
export function initStage() {
  for (const b of $$('[data-stage-set]')) b.addEventListener('click', () => setStage(b.dataset.stageSet));
  setStage(document.documentElement.dataset.stage || 'light', false);
}
