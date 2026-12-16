// SVG generators for headers, dividers and animated elements.
// Pure functions that return SVG strings: used by scripts/build.mjs to write assets/
// and by the gallery site to build customized copies in the browser.
// SVGs shown through <img> cannot load web fonts, so every face here is a system stack.

export const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace";

export const THEMES = {
  night: { bg: '#0F1A2B', panel: '#14223A', ink: '#E8EEF7', muted: '#8A9BB4', line: '#26364F', accent: '#5B8CFF', accent2: '#3FD0B6' },
  paper: { bg: '#F6F8FB', panel: '#FFFFFF', ink: '#18212F', muted: '#5A6B82', line: '#D5DDE8', accent: '#2F5BEA', accent2: '#0E9F8A' },
  ember: { bg: '#1E1512', panel: '#281C18', ink: '#F6E9DF', muted: '#B49A88', line: '#3A2A23', accent: '#FF8A4C', accent2: '#F2C14E' },
};

// Mid-tone colors that read on both GitHub light (#FFFFFF) and dark (#0D1117) backgrounds.
const NEUTRAL = { line: '#8C99AB', accent: '#4C7DF0', accent2: '#16A38A' };

export const DEFAULTS = {
  name: 'Your Name',
  handle: 'your-handle',
  tagline: 'I build small tools that make other people faster.',
  theme: 'night',
  facts: [['based in', 'Somewhere, Earth'], ['focus', 'Developer tools'], ['open to', 'Collaborations']],
  langs: [['TypeScript', '3178C6', 38], ['Python', '3776AB', 24], ['Go', '00ADD8', 18], ['Rust', 'DEA584', 12], ['Shell', '4EAA25', 8]],
  lines: ['Writing small tools that last', 'Reading other people’s code', 'Shipping on Fridays, carefully'],
  status: 'Available for freelance work',
  detail: 'from March',
  stack: ['TypeScript', 'Go', 'PostgreSQL', 'Docker', 'Neovim', 'Linux', 'Grafana', 'Rust'],
  playing: 'Refactoring the build system',
  playingLabel: 'now working on',
  skills: [['Rust', 70], ['Kubernetes', 45], ['Japanese', 25]],
};

const REDUCED = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Rough advance widths, in em, for the system stacks above.
export function textWidth(text, size, { mono = false, bold = false } = {}) {
  if (mono) return [...String(text)].length * 0.6 * size;
  let w = 0;
  for (const ch of String(text)) {
    if ('il.,:;|!\'’'.includes(ch)) w += 0.28;
    else if ('fjrt()[] '.includes(ch)) w += 0.36;
    else if ('mwMW@'.includes(ch)) w += 0.86;
    else if (ch >= 'A' && ch <= 'Z') w += 0.66;
    else w += 0.54;
  }
  return w * size * (bold ? 1.06 : 1);
}

// Fit text into maxWidth: returns attributes that squeeze spacing only when needed.
function fit(text, size, maxWidth, opts) {
  const w = textWidth(text, size, opts);
  return w > maxWidth ? ` textLength="${Math.round(maxWidth)}" lengthAdjust="spacingAndGlyphs"` : '';
}

function hash(str) {
  let h = 2166136261;
  for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rng(seed) {
  let s = seed || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; };
}

function svgOpen(w, h, title, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"${extra}><title>${esc(title)}</title>`;
}

const theme = (o) => THEMES[o.theme] || THEMES.night;
const opts = (o) => ({ ...DEFAULTS, ...o });

/* ---------- headers (1200 x 300) ---------- */

export function headerBlueprint(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, x0 = 80, size = 76;
  const nameW = Math.min(textWidth(o.name, size, { bold: true }), 700);
  const x1 = x0 + nameW, dimY = 92;
  const label = `@${o.handle}`;
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs>
  <pattern id="minor" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${t.line}" stroke-width="0.6"/></pattern>
  <pattern id="major" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="url(#minor)"/><path d="M100 0H0V100" fill="none" stroke="${t.line}" stroke-width="1.2"/></pattern>
</defs>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<rect width="${W}" height="${H}" rx="10" fill="url(#major)" opacity="0.9"/>
<g stroke="${t.accent}" stroke-width="1.2" fill="none">
  <path d="M${x0} ${dimY - 14}V${dimY + 30}M${x1} ${dimY - 14}V${dimY + 30}"/>
  <path d="M${x0} ${dimY}H${x1}"/>
  <path d="M${x0 + 10} ${dimY - 5}L${x0} ${dimY}L${x0 + 10} ${dimY + 5}M${x1 - 10} ${dimY - 5}L${x1} ${dimY}L${x1 - 10} ${dimY + 5}"/>
</g>
<rect x="${(x0 + x1) / 2 - textWidth(label, 15, { mono: true }) / 2 - 8}" y="${dimY - 11}" width="${textWidth(label, 15, { mono: true }) + 16}" height="22" fill="${t.bg}"/>
<text x="${(x0 + x1) / 2}" y="${dimY + 5}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${t.accent}">${esc(label)}</text>
<text x="${x0}" y="182" font-family="${SANS}" font-size="${size}" font-weight="700" fill="${t.ink}"${fit(o.name, size, 700, { bold: true })}>${esc(o.name)}</text>
<text x="${x0}" y="226" font-family="${SANS}" font-size="22" fill="${t.muted}"${fit(o.tagline, 22, 640)}>${esc(o.tagline)}</text>
<g font-family="${MONO}" font-size="11" fill="${t.muted}">
  <rect x="860" y="196" width="300" height="72" fill="${t.bg}" stroke="${t.accent}" stroke-width="1"/>
  <path d="M860 220H1160M860 244H1160M1010 196V268" stroke="${t.accent}" stroke-width="0.8"/>
  <text x="870" y="212">DRAWN BY</text><text x="1020" y="212" fill="${t.ink}"${fit(o.handle, 11, 130, { mono: true })}>${esc(o.handle)}</text>
  <text x="870" y="236">PART</text><text x="1020" y="236" fill="${t.ink}">PROFILE README</text>
  <text x="870" y="260">SHEET</text><text x="1020" y="260" fill="${t.ink}">1 OF 1</text>
</g>
</svg>`;
}

export function headerContour(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, cx = 930, cy = 150;
  const r = rng(hash(o.name));
  const waves = Array.from({ length: 4 }, () => ({ k: 2 + Math.floor(r() * 4), a: 0.05 + r() * 0.1, p: r() * Math.PI * 2 }));
  const rings = [];
  for (let i = 0; i < 16; i++) {
    const base = 26 + i * 21;
    const pts = [];
    for (let s = 0; s <= 120; s++) {
      const th = (s / 120) * Math.PI * 2;
      let k = 1;
      for (const w of waves) k += w.a * Math.sin(w.k * th + w.p + i * 0.18);
      const rad = base * k;
      pts.push(`${(cx + Math.cos(th) * rad * 1.35).toFixed(1)} ${(cy + Math.sin(th) * rad).toFixed(1)}`);
    }
    const hl = i === 5 || i === 11;
    rings.push(`<path d="M${pts.join('L')}Z" fill="none" stroke="${hl ? t.accent : t.line}" stroke-width="${hl ? 1.6 : 1.1}"/>`);
  }
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0.28" stop-color="${t.bg}"/><stop offset="0.55" stop-color="${t.bg}" stop-opacity="0"/></linearGradient></defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${t.bg}"/>${rings.join('')}<rect width="${W}" height="${H}" fill="url(#fade)"/></g>
<text x="72" y="148" font-family="${SANS}" font-size="64" font-weight="700" fill="${t.ink}"${fit(o.name, 64, 600, { bold: true })}>${esc(o.name)}</text>
<text x="74" y="192" font-family="${SANS}" font-size="22" fill="${t.muted}"${fit(o.tagline, 22, 560)}>${esc(o.tagline)}</text>
<text x="74" y="240" font-family="${MONO}" font-size="15" fill="${t.accent}">@${esc(o.handle)}</text>
</svg>`;
}

export function headerShell(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300;
  const prompt = (y, cmd) => `<text x="64" y="${y}" font-family="${MONO}" font-size="20"><tspan fill="${t.accent2}">${esc(o.handle)}</tspan><tspan fill="${t.muted}">:~$ </tspan><tspan fill="${t.ink}">${esc(cmd)}</tspan></text>`;
  const promptW = textWidth(`${o.handle}:~$ `, 20, { mono: true });
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<style>.cur{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}${REDUCED}</style>
<rect width="${W}" height="${H}" rx="12" fill="${t.bg}"/>
<path d="M0 12a12 12 0 0 1 12-12h1176a12 12 0 0 1 12 12v26H0z" fill="${t.panel}"/>
<g fill="${t.line}"><circle cx="26" cy="19" r="6"/><circle cx="46" cy="19" r="6"/><circle cx="66" cy="19" r="6"/></g>
<text x="600" y="24" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${t.muted}">zsh: ~/profile</text>
${prompt(84, 'whoami')}
<text x="64" y="140" font-family="${MONO}" font-size="44" font-weight="700" fill="${t.ink}"${fit(o.name, 44, 1060, { mono: true })}>${esc(o.name)}</text>
${prompt(190, 'cat about.txt')}
<text x="64" y="224" font-family="${MONO}" font-size="20" fill="${t.muted}"${fit(o.tagline, 20, 1060, { mono: true })}>${esc(o.tagline)}</text>
<text x="64" y="268" font-family="${MONO}" font-size="20"><tspan fill="${t.accent2}">${esc(o.handle)}</tspan><tspan fill="${t.muted}">:~$ </tspan></text>
<rect class="cur" x="${64 + promptW + 2}" y="251" width="11" height="22" fill="${t.accent}"/>
</svg>`;
}

export function headerSignal(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, base = 232;
  const r = rng(hash(o.handle));
  const pts = [];
  for (let x = 0; x <= W; x += 8) {
    let y = base + (r() - 0.5) * 4;
    const d = x - 760;
    if (d > -60 && d < 100) {
      const env = Math.exp(-((d - 20) ** 2) / 900);
      y = base - Math.sin(d / 9) * 70 * env;
    }
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  const path = `M${pts.join('L')}`;
  const grid = Array.from({ length: 11 }, (_, i) => `M${i * 120} 140V290`).join('') + 'M0 170H1200M0 232H1200M0 290H1200';
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<style>${REDUCED}</style>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<path d="${grid}" stroke="${t.line}" stroke-width="1" fill="none" stroke-dasharray="2 6"/>
<path id="trace" d="${path}" fill="none" stroke="${t.accent2}" stroke-width="2.2" stroke-linejoin="round"/>
<circle r="5" fill="${t.ink}"><animateMotion dur="6s" repeatCount="indefinite" path="${path}"/></circle>
<text x="64" y="96" font-family="${SANS}" font-size="62" font-weight="700" fill="${t.ink}"${fit(o.name, 62, 700, { bold: true })}>${esc(o.name)}</text>
<text x="66" y="136" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 700)}>${esc(o.tagline)}</text>
<text x="1136" y="60" text-anchor="end" font-family="${MONO}" font-size="14" fill="${t.accent2}">CH1 @${esc(o.handle)}</text>
</svg>`;
}

export function headerLedger(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300;
  const facts = o.facts.slice(0, 3).map(([k, v], i) => {
    const y = 104 + i * 58;
    return `<text x="760" y="${y}" font-family="${MONO}" font-size="14" fill="${t.muted}">${esc(k)}</text>
<text x="1136" y="${y}" text-anchor="end" font-family="${SANS}" font-size="20" fill="${t.ink}"${fit(v, 20, 250)}>${esc(v)}</text>
<path d="M760 ${y + 20}H1136" stroke="${t.line}"/>`;
  }).join('\n');
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<path d="M700 56V244" stroke="${t.line}" stroke-width="1.5"/>
<rect x="64" y="64" width="40" height="6" fill="${t.accent}"/>
<text x="64" y="146" font-family="${SANS}" font-size="58" font-weight="700" fill="${t.ink}"${fit(o.name, 58, 580, { bold: true })}>${esc(o.name)}</text>
<text x="64" y="192" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 580)}>${esc(o.tagline)}</text>
${facts}
</svg>`;
}

export function headerSpectrum(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, x0 = 64, barW = 1072, y = 176;
  const total = o.langs.reduce((s, l) => s + Number(l[2]), 0) || 1;
  let x = x0;
  const segs = o.langs.map(([name, color, pct], i) => {
    const w = (Number(pct) / total) * barW;
    const s = `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(w - 3, 1).toFixed(1)}" height="22" fill="#${String(color).replace('#', '')}"/>`
      + (w > 70 ? `<text x="${x.toFixed(1)}" y="${y + 50}" font-family="${MONO}" font-size="14" fill="${t.ink}">${esc(name)}</text><text x="${x.toFixed(1)}" y="${y + 70}" font-family="${MONO}" font-size="13" fill="${t.muted}">${Math.round((pct / total) * 100)}%</text>` : '');
    x += w;
    return s;
  }).join('');
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs><clipPath id="bar"><rect x="${x0}" y="${y}" width="${barW}" height="22" rx="6"/></clipPath></defs>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<text x="${x0}" y="106" font-family="${SANS}" font-size="60" font-weight="700" fill="${t.ink}"${fit(o.name, 60, 640, { bold: true })}>${esc(o.name)}</text>
<text x="${x0 + 2}" y="146" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 1000)}>${esc(o.tagline)}</text>
<g clip-path="url(#bar)">${segs.replace(/<text[^]*?<\/text>/g, '')}</g>
${segs.replace(/<rect[^>]*\/>/g, '')}
</svg>`;
}

/* ---------- dividers (1200 x 40) ---------- */

export function dividerTrace() {
  const c = NEUTRAL;
  const d = 'M24 20H300L316 8H520L536 20H660L676 32H880L896 20H1176';
  return `${svgOpen(1200, 40, 'Divider: circuit trace')}
<path d="${d}" fill="none" stroke="${c.line}" stroke-width="2" stroke-linejoin="round"/>
<g fill="none" stroke="${c.accent}" stroke-width="2"><circle cx="18" cy="20" r="6"/><circle cx="1182" cy="20" r="6"/><circle cx="600" cy="20" r="4"/></g>
<g fill="${c.accent}"><circle cx="418" cy="8" r="3"/><circle cx="778" cy="32" r="3"/></g>
</svg>`;
}

export function dividerWave() {
  const c = NEUTRAL;
  const sine = (phase, amp) => {
    const p = [];
    for (let x = 0; x <= 1200; x += 6) p.push(`${x} ${(20 + Math.sin(x / 38 + phase) * amp).toFixed(1)}`);
    return `M${p.join('L')}`;
  };
  return `${svgOpen(1200, 40, 'Divider: wave')}
<path d="${sine(0, 7)}" fill="none" stroke="${c.accent}" stroke-width="2"/>
<path d="${sine(1.4, 5)}" fill="none" stroke="${c.line}" stroke-width="1.5"/>
</svg>`;
}

export function dividerDots() {
  const c = NEUTRAL;
  const dots = [];
  for (let i = 0; i < 49; i++) {
    const x = 24 + i * 23;
    const k = 1 - Math.abs(i - 24) / 24;
    dots.push(`<circle cx="${x.toFixed(1)}" cy="20" r="${(1.2 + k * 3.4).toFixed(2)}" fill="${i % 6 === 0 ? c.accent : c.line}"/>`);
  }
  return `${svgOpen(1200, 40, 'Divider: dots')}${dots.join('')}</svg>`;
}

export function dividerScan() {
  const c = NEUTRAL;
  return `${svgOpen(1200, 40, 'Divider: scan line')}
<style>.s{animation:scan 3.6s cubic-bezier(.45,0,.55,1) infinite alternate}@keyframes scan{from{transform:translateX(0)}to{transform:translateX(1040px)}}${REDUCED}</style>
<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${c.accent}" stop-opacity="0"/><stop offset="0.5" stop-color="${c.accent}"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></linearGradient></defs>
<path d="M0 20H1200" stroke="${c.line}" stroke-width="1.5"/>
<rect class="s" x="0" y="18" width="160" height="4" rx="2" fill="url(#g)"/>
</svg>`;
}

const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };

export function dividerMorse(input = {}) {
  const c = NEUTRAL;
  const phrase = (input.phrase || 'keep going').toUpperCase();
  const marks = [];
  let x = 0;
  for (const ch of phrase) {
    if (ch === ' ') { x += 24; continue; }
    for (const sym of MORSE[ch] || '') {
      const w = sym === '.' ? 6 : 20;
      marks.push([x, w]);
      x += w + 6;
    }
    x += 14;
  }
  const off = (1200 - x) / 2;
  const body = marks.map(([mx, w]) => `<rect x="${(off + mx).toFixed(1)}" y="17" width="${w}" height="6" rx="3" fill="${w > 6 ? c.accent : c.line}"/>`).join('');
  return `${svgOpen(1200, 40, `Divider: Morse code for ${phrase.toLowerCase()}`)}
<path d="M0 20H${(off - 24).toFixed(1)}M${(off + x + 10).toFixed(1)} 20H1200" stroke="${c.line}" stroke-width="1"/>${body}</svg>`;
}

export function dividerNotch() {
  const c = NEUTRAL;
  return `${svgOpen(1200, 40, 'Divider: notch')}
<path d="M40 20H570L584 30H616L630 20H1160" fill="none" stroke="${c.line}" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="594" y="12" width="12" height="6" rx="1" fill="${c.accent}"/>
</svg>`;
}

/* ---------- animated ---------- */

export function animTyping(input = {}) {
  const o = opts(input); const t = theme(o);
  const lines = (o.lines || []).filter(Boolean).slice(0, 4);
  if (!lines.length) lines.push('hello, world');
  const size = 22, cw = size * 0.6, x0 = 52, W = 900, H = 64;
  const slots = lines.map((l) => {
    const n = [...l].length;
    return { n, type: n * 0.065, hold: 1.8, erase: n * 0.025, gap: 0.35 };
  });
  const T = slots.reduce((s, x) => s + x.type + x.hold + x.erase + x.gap, 0);
  const pc = (v) => `${((v / T) * 100).toFixed(3)}%`;
  let at = 0;
  const css = [];
  const groups = lines.map((line, i) => {
    const s = slots[i];
    const w = s.n * cw;
    const a = at, b = at + s.type, c = b + s.hold, d = c + s.erase, e = d + s.gap;
    at = e;
    css.push(`@keyframes v${i}{0%{opacity:0}${a ? `${pc(a)}{opacity:1}` : '0%{opacity:1}'}${pc(e - 0.001)}{opacity:1}${pc(e)}{opacity:0}100%{opacity:0}}`);
    css.push(`@keyframes m${i}{0%,${pc(a)}{transform:translateX(0);animation-timing-function:steps(${s.n},end)}${pc(b)}{transform:translateX(${w}px)}${pc(c)}{transform:translateX(${w}px);animation-timing-function:steps(${s.n},end)}${pc(d)},100%{transform:translateX(0)}}`);
    css.push(`.g${i}{opacity:${i ? 0 : 1};animation:v${i} ${T.toFixed(2)}s infinite step-end}.k${i}{transform:translateX(${i ? 0 : w}px);animation:m${i} ${T.toFixed(2)}s infinite}`);
    return `<g class="g${i}"><text x="${x0}" y="40" font-family="${MONO}" font-size="${size}" fill="${t.ink}" textLength="${w.toFixed(1)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${esc(line)}</text>
<g class="k${i}"><rect x="${x0}" y="12" width="${(w + cw * 2).toFixed(1)}" height="40" fill="${t.panel}"/><rect class="cur" x="${x0 + 1}" y="20" width="${(cw * 0.9).toFixed(1)}" height="26" fill="${t.accent}"/></g></g>`;
  });
  return `${svgOpen(W, H, `Typing: ${lines.join(' / ')}`)}
<style>${css.join('')}.cur{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.panel}" stroke="${t.line}"/>
<text x="24" y="40" font-family="${MONO}" font-size="${size}" fill="${t.accent2}">›</text>
${groups.join('\n')}
</svg>`;
}

export function animAvailable(input = {}) {
  const o = opts(input); const t = theme(o);
  const main = o.status, sub = o.detail ? `  ${o.detail}` : '';
  const w1 = textWidth(main, 17, { bold: true }), w2 = textWidth(sub, 15);
  const W = Math.ceil(64 + w1 + w2 + 26), H = 48;
  return `${svgOpen(W, H, `${main}${sub}`)}
<style>.ring{transform-box:fill-box;transform-origin:center;animation:ping 2s cubic-bezier(0,0,.2,1) infinite}@keyframes ping{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(2.6);opacity:0}}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24" fill="${t.panel}" stroke="${t.line}"/>
<circle class="ring" cx="28" cy="24" r="6" fill="${t.accent2}"/>
<circle cx="28" cy="24" r="6" fill="${t.accent2}"/>
<text x="48" y="30" font-family="${SANS}" font-size="17" font-weight="600" fill="${t.ink}" xml:space="preserve">${esc(main)}<tspan font-size="15" font-weight="400" fill="${t.muted}">${esc(sub)}</tspan></text>
</svg>`;
}

export function animMarquee(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 900, H = 56, size = 18, gap = 44;
  let x = 0;
  const items = o.stack.map((s) => {
    const w = textWidth(s, size, { mono: true });
    const out = `<text x="${x.toFixed(1)}" y="35" font-family="${MONO}" font-size="${size}" fill="${t.ink}" textLength="${w.toFixed(1)}">${esc(s)}</text><circle cx="${(x + w + gap / 2).toFixed(1)}" cy="29" r="3" fill="${t.accent}"/>`;
    x += w + gap;
    return out;
  }).join('');
  const span = x;
  const copies = Math.ceil(W / span) + 1;
  const strip = Array.from({ length: copies }, (_, i) => `<g transform="translate(${(i * span).toFixed(1)} 0)">${items}</g>`).join('');
  const dur = (span / 40).toFixed(1);
  return `${svgOpen(W, H, `Stack: ${o.stack.join(', ')}`)}
<style>.m{animation:slide ${dur}s linear infinite}@keyframes slide{to{transform:translateX(-${span.toFixed(1)}px)}}${REDUCED}</style>
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath>
<linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="${t.panel}"/><stop offset="0.06" stop-color="${t.panel}" stop-opacity="0"/><stop offset="0.94" stop-color="${t.panel}" stop-opacity="0"/><stop offset="1" stop-color="${t.panel}"/></linearGradient></defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${t.panel}"/><g transform="translate(24 0)"><g class="m">${strip}</g></g><rect width="${W}" height="${H}" fill="url(#f)"/></g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${t.line}"/>
</svg>`;
}

export function animEqualizer(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 560, H = 72;
  const durs = [0.9, 1.3, 0.7, 1.1, 0.8];
  const bars = durs.map((d, i) => `<rect class="b" x="${24 + i * 9}" y="20" width="6" height="32" rx="2" fill="${t.accent2}" style="animation-duration:${d}s;animation-delay:-${(i * 0.23).toFixed(2)}s"/>`).join('');
  return `${svgOpen(W, H, `${o.playingLabel}: ${o.playing}`)}
<style>.b{transform-box:fill-box;transform-origin:bottom;animation:eq 1s ease-in-out infinite alternate}@keyframes eq{0%{transform:scaleY(.2)}100%{transform:scaleY(1)}}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>
${bars}
<text x="88" y="31" font-family="${MONO}" font-size="13" fill="${t.muted}">${esc(o.playingLabel)}</text>
<text x="88" y="54" font-family="${SANS}" font-size="19" font-weight="600" fill="${t.ink}"${fit(o.playing, 19, W - 112, { bold: true })}>${esc(o.playing)}</text>
</svg>`;
}

export function animProgress(input = {}) {
  const o = opts(input); const t = theme(o);
  const rows = o.skills.slice(0, 6);
  const W = 600, H = 28 + rows.length * 44;
  const css = [];
  const body = rows.map(([name, pct], i) => {
    const y = 24 + i * 44, w = Math.max(0, Math.min(100, Number(pct))) * 3.2;
    css.push(`.p${i}{animation:fill 1.6s ${(0.3 + i * 0.25).toFixed(2)}s cubic-bezier(.2,.7,.2,1) both}`);
    return `<text x="24" y="${y + 18}" font-family="${SANS}" font-size="17" fill="${t.ink}"${fit(name, 17, 170)}>${esc(name)}</text>
<rect x="206" y="${y + 6}" width="320" height="14" rx="7" fill="${t.line}"/>
<rect class="p${i}" x="206" y="${y + 6}" width="${w}" height="14" rx="7" fill="${t.accent}" style="transform-box:fill-box;transform-origin:left"/>
<text x="576" y="${y + 18}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${t.muted}">${pct}%</text>`;
  }).join('\n');
  return `${svgOpen(W, H, `Learning progress: ${rows.map(([n, p]) => `${n} ${p}%`).join(', ')}`)}
<style>@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}${css.join('')}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>
${body}
</svg>`;
}

export function animCommit(input = {}) {
  const t = theme(opts(input));
  const W = 900, H = 120, T = 7;
  // Each node appears when the drawing line reaches it. Lines draw over 0-45% of the loop.
  const mainNodes = [30, 130, 210, 460, 760, 870];
  const branchNodes = [320, 420, 520];
  const css = [];
  const node = (cx, cy, r, fill, at, i) => {
    const p = Math.min(Math.max(at, 0), 0.47) * 100;
    css.push(`@keyframes n${i}{0%,${p.toFixed(1)}%{opacity:0}${(p + 2).toFixed(1)}%,92%{opacity:1}100%{opacity:0}}.n${i}{animation:n${i} ${T}s infinite}`);
    return `<circle class="n${i}" cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
  };
  let i = 0;
  const nodes = [
    ...mainNodes.map((x) => node(x, 80, 8, t.muted, ((x - 30) / 840) * 0.45, i++)),
    ...branchNodes.map((x) => node(x, 36, 8, t.accent, 0.06 + ((x - 210) / 430) * 0.45, i++)),
    node(640, 80, 10, t.accent2, 0.5, i++),
  ].join('');
  return `${svgOpen(W, H, 'A feature branch splits from main and merges back')}
<style>.d{stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw ${T}s ease-in-out infinite}.d2{animation-delay:.4s}@keyframes draw{0%{stroke-dashoffset:1000;opacity:1}45%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}${css.join('')}@media (prefers-reduced-motion: reduce){*{animation:none!important}.d{stroke-dashoffset:0}}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>
<path class="d" d="M30 80H870" stroke="${t.muted}" stroke-width="3" fill="none" pathLength="1000"/>
<path class="d d2" d="M210 80C250 80 250 36 290 36H560C600 36 600 80 640 80" stroke="${t.accent}" stroke-width="3" fill="none" pathLength="1000"/>
<g stroke="${t.panel}" stroke-width="3">${nodes}</g>
<text x="300" y="18" font-family="${MONO}" font-size="12" fill="${t.accent}">feature</text>
<text x="626" y="112" font-family="${MONO}" font-size="12" fill="${t.muted}">merge</text>
</svg>`;
}

export const GENERATORS = {
  'header-blueprint': headerBlueprint,
  'header-contour': headerContour,
  'header-shell': headerShell,
  'header-signal': headerSignal,
  'header-ledger': headerLedger,
  'header-spectrum': headerSpectrum,
  'divider-trace': dividerTrace,
  'divider-wave': dividerWave,
  'divider-dots': dividerDots,
  'divider-scan': dividerScan,
  'divider-morse': dividerMorse,
  'divider-notch': dividerNotch,
  'anim-typing': animTyping,
  'anim-available': animAvailable,
  'anim-marquee': animMarquee,
  'anim-equalizer': animEqualizer,
  'anim-progress': animProgress,
  'anim-commit': animCommit,
};
