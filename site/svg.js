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
  items: [['Shipping features', 40], ['Reviewing pull requests', 25], ['Reading docs', 20], ['Coffee', 15]],
  steps: ['install dependencies', 'lint 214 files', 'run 128 tests', 'build profile README'],
  uptimeLabel: 'profile uptime, last 90 days',
  uptime: '99.98%',
  location: 'Somewhere, Earth',
  timezone: 'UTC−5',
  stops: ['Bash', 'Python', 'Go', 'Kubernetes', 'Rust'],
  was: 'I’m still working out what I want to build.',
  board: ['09:30 CODE REVIEW', '11:00 RELEASE V2.1', '14:15 PAIRING', '16:40 WRITE THE DOCS'],
  tasks: ['Fix the flaky test', 'Write the changelog', 'Ship v2.1'],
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
<style>.dot{offset-path:path('${path}');offset-distance:64%;offset-rotate:0deg;animation:run 6s linear infinite}@keyframes run{from{offset-distance:0%}to{offset-distance:100%}}${REDUCED}</style>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<path d="${grid}" stroke="${t.line}" stroke-width="1" fill="none" stroke-dasharray="2 6"/>
<path d="${path}" fill="none" stroke="${t.accent2}" stroke-width="2.2" stroke-linejoin="round"/>
<circle class="dot" r="5" fill="${t.ink}"/>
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

/* ---------- more headers ---------- */

function mix(a, b, t) {
  const pa = a.replace('#', ''), pb = b.replace('#', '');
  const c = [0, 2, 4].map((i) => Math.round(parseInt(pa.slice(i, i + 2), 16) * (1 - t) + parseInt(pb.slice(i, i + 2), 16) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Hollerith punch-card code: rows 12, 11, 0, 1..9 (top to bottom).
function hollerith(ch) {
  const c = ch.toUpperCase();
  if (c >= '0' && c <= '9') return [Number(c) + 2];
  if (c >= 'A' && c <= 'I') return [0, c.charCodeAt(0) - 64 + 2];
  if (c >= 'J' && c <= 'R') return [1, c.charCodeAt(0) - 73 + 2];
  if (c >= 'S' && c <= 'Z') return [2, c.charCodeAt(0) - 81 + 3];
  return { '.': [0, 5, 10], '-': [1], '/': [2, 3], '@': [6, 10], '_': [2, 7, 10], '&': [0] }[c] || [];
}

export function headerPunchcard(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, x0 = 64, cols = 64, cw = 16.4, rowH = 11.6, top = 132;
  const text = `${o.name}  @${o.handle}`.slice(0, cols);
  const holes = [], digits = [];
  for (let c = 0; c < cols; c++) {
    const x = x0 + c * cw;
    const punched = new Set(hollerith(text[c] || ' '));
    for (let r = 0; r < 12; r++) {
      const y = top + r * rowH;
      if (punched.has(r)) holes.push(`<rect x="${(x + 3).toFixed(1)}" y="${y.toFixed(1)}" width="${(cw - 6).toFixed(1)}" height="${(rowH - 3).toFixed(1)}" rx="1" fill="${t.accent}"/>`);
      else if (r >= 2) digits.push(`<text x="${(x + cw / 2).toFixed(1)}" y="${(y + 8).toFixed(1)}">${r - 2}</text>`);
    }
  }
  const printed = [...text].map((ch, c) => (ch === ' ' ? '' : `<text x="${(x0 + c * cw + cw / 2).toFixed(1)}" y="122">${esc(ch.toUpperCase())}</text>`)).join('');
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<path d="M60 24H1150a12 12 0 0 1 12 12V276H40V44z" fill="${t.panel}" stroke="${t.line}"/>
<text x="${x0}" y="78" font-family="${SANS}" font-size="46" font-weight="700" fill="${t.ink}"${fit(o.name, 46, 640, { bold: true })}>${esc(o.name)}</text>
<text x="1136" y="70" text-anchor="end" font-family="${MONO}" font-size="15" fill="${t.muted}"${fit(o.tagline, 15, 420, { mono: true })}>${esc(o.tagline)}</text>
<g font-family="${MONO}" font-size="12" font-weight="700" fill="${t.ink}" text-anchor="middle">${printed}</g>
<g font-family="${MONO}" font-size="8" fill="${t.muted}" text-anchor="middle" opacity="0.7">${digits.join('')}</g>
${holes.join('')}
<text x="1136" y="96" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.muted}">80 COLUMN · ${cols} USED</text>
</svg>`;
}

export function headerSkyline(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, cols = 26, rows = 7, s = 14, ox = 760, oy = 66;
  const r = rng(hash(`${o.handle}skyline`));
  const towers = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const v = r();
      const level = v < 0.28 ? 0 : v < 0.55 ? 1 : v < 0.78 ? 2 : v < 0.93 ? 3 : 4;
      towers.push({ row, col, level, h: level ? 6 + level * 12 + Math.round(r() * 8) : 2 });
    }
  }
  // back to front so nearer towers overlap farther ones
  towers.sort((a, b) => (a.row + a.col) - (b.row + b.col));
  const shades = [t.line, mix(t.panel, t.accent2, 0.35), mix(t.panel, t.accent2, 0.6), mix(t.panel, t.accent2, 0.85), t.accent2];
  const prisms = towers.map(({ row, col, level, h }) => {
    const x = ox + (col - row) * s, y = oy + (col + row) * s / 2;
    const top = shades[level];
    const left = mix(top, '#000000', 0.25), right = mix(top, '#000000', 0.42);
    return `<path d="M${x} ${y - h}l${s} ${s / 2}l-${s} ${s / 2}l-${s} -${s / 2}z" fill="${top}"/><path d="M${x - s} ${y - h + s / 2}l${s} ${s / 2}v${h}l-${s} -${s / 2}z" fill="${left}"/><path d="M${x} ${y - h + s}l${s} -${s / 2}v${h}l-${s} ${s / 2}z" fill="${right}"/>`;
  }).join('');
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<g clip-path="url(#c)">${prisms}</g>
<text x="64" y="132" font-family="${SANS}" font-size="58" font-weight="700" fill="${t.ink}"${fit(o.name, 58, 520, { bold: true })}>${esc(o.name)}</text>
<text x="66" y="174" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 500)}>${esc(o.tagline)}</text>
<text x="66" y="226" font-family="${MONO}" font-size="14" fill="${t.accent2}">a year of commits, seen from the side</text>
</svg>`;
}

export function headerReceipt(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300;
  const items = (o.items || []).slice(0, 5);
  const total = items.reduce((n, [, v]) => n + Number(v), 0);
  const paper = t === THEMES.paper ? '#FFFFFF' : mix(t.ink, '#FFFFFF', 0.4);
  const ink = '#24292F', faint = '#6E7781';
  const px = 760, pw = 340, py = 22;
  const lineY = (i) => py + 96 + i * 22;
  const rows = items.map(([name, v], i) => {
    const label = String(name).toUpperCase();
    return `<text x="${px + 22}" y="${lineY(i)}"${fit(label, 13, 230, { mono: true })}>${esc(label)}</text><text x="${px + pw - 22}" y="${lineY(i)}" text-anchor="end">${Number(v)}%</text>`;
  }).join('');
  const after = lineY(items.length);
  const bars = Array.from({ length: 46 }, (_, i) => {
    const w = 1 + (hash(`${o.handle}${i}`) % 3);
    return `<rect x="${px + 32 + i * 6}" y="${after + 44}" width="${w}" height="30" fill="${ink}"/>`;
  }).join('');
  const zig = (y, dir) => Array.from({ length: 35 }, (_, i) => `L${px + (i + 0.5) * (pw / 35)} ${y + dir * 6}L${px + (i + 1) * (pw / 35)} ${y}`).join('');
  const bottom = after + 96;
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<text x="64" y="128" font-family="${SANS}" font-size="58" font-weight="700" fill="${t.ink}"${fit(o.name, 58, 600, { bold: true })}>${esc(o.name)}</text>
<text x="66" y="170" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 600)}>${esc(o.tagline)}</text>
<text x="66" y="220" font-family="${MONO}" font-size="14" fill="${t.accent}">where the time goes ›</text>
<g clip-path="url(#c)"><g transform="rotate(-3 ${px + pw / 2} 150)">
<path d="M${px} ${py}${zig(py, -1)}V${bottom}${zig(bottom, 1).replace(/L([\d.]+) /g, (m, x) => `L${2 * px + pw - Number(x)} `)}Z" fill="${paper}"/>
<g font-family="${MONO}" font-size="13" fill="${ink}">
<text x="${px + pw / 2}" y="${py + 34}" text-anchor="middle" font-weight="700" font-size="15">@${esc(o.handle).toUpperCase()}</text>
<text x="${px + pw / 2}" y="${py + 54}" text-anchor="middle" fill="${faint}" font-size="11">PROFILE README · ORDER #${String(hash(o.handle) % 9000 + 1000)}</text>
<path d="M${px + 22} ${py + 70}H${px + pw - 22}" stroke="${faint}" stroke-dasharray="3 3"/>
${rows}
<path d="M${px + 22} ${after - 8}H${px + pw - 22}" stroke="${faint}" stroke-dasharray="3 3"/>
<text x="${px + 22}" y="${after + 14}" font-weight="700">TOTAL</text><text x="${px + pw - 22}" y="${after + 14}" text-anchor="end" font-weight="700">${total}%</text>
</g>${bars}</g></g>
</svg>`;
}

export function headerOrbit(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, cx = 930, cy = 150;
  const orbits = [[90, 34, 9, t.accent2], [150, 56, 15, t.accent], [215, 82, 24, t.muted]];
  const ell = (rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 -${rx * 2} 0`;
  const css = orbits.map(([rx, ry, d], i) => `.o${i}{offset-path:path('${ell(rx, ry)}');offset-rotate:0deg;offset-distance:${(i * 31) % 100}%;animation:orb ${d}s linear infinite}`).join('');
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<style>${css}@keyframes orb{from{offset-distance:0%}to{offset-distance:100%}}${REDUCED}</style>
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
${orbits.map(([rx, ry]) => `<path d="${ell(rx, ry)}" fill="none" stroke="${t.line}" stroke-width="1.2"/>`).join('')}
<circle cx="${cx}" cy="${cy}" r="18" fill="${t.accent}"/><circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${t.accent}" stroke-opacity="0.35"/>
${orbits.map(([, , , c], i) => `<circle class="o${i}" r="${7 - i}" fill="${c}"/>`).join('')}
<text x="64" y="132" font-family="${SANS}" font-size="60" font-weight="700" fill="${t.ink}"${fit(o.name, 60, 600, { bold: true })}>${esc(o.name)}</text>
<text x="66" y="174" font-family="${SANS}" font-size="21" fill="${t.muted}"${fit(o.tagline, 21, 600)}>${esc(o.tagline)}</text>
<text x="66" y="226" font-family="${MONO}" font-size="15" fill="${t.accent}">@${esc(o.handle)}</text>
</svg>`;
}

/* ---------- more dividers ---------- */

export function dividerContrib() {
  const greens = ['#9BE9A8', '#40C463', '#30A14E', '#216E39'];
  const r = rng(2026);
  const n = 88, size = 10, gap = 3.6;
  const x0 = (1200 - (n * size + (n - 1) * gap)) / 2;
  const cells = Array.from({ length: n }, (_, i) => {
    const v = r();
    const fill = v < 0.3 ? NEUTRAL.line : greens[Math.min(3, Math.floor((v - 0.3) / 0.175))];
    return `<rect x="${(x0 + i * (size + gap)).toFixed(1)}" y="15" width="${size}" height="${size}" rx="2" fill="${fill}"${v < 0.3 ? ' fill-opacity="0.35"' : ''}/>`;
  }).join('');
  return `${svgOpen(1200, 40, 'Divider: a row of contribution squares')}${cells}</svg>`;
}

export function dividerRuler() {
  const c = NEUTRAL;
  let ticks = '', labels = '';
  for (let x = 0; x <= 1200; x += 10) {
    const big = x % 100 === 0, mid = x % 50 === 0;
    ticks += `M${x + 0.5} 4v${big ? 16 : mid ? 11 : 6}`;
    if (big && x < 1200) labels += `<text x="${x + 4}" y="34">${x}</text>`;
  }
  return `${svgOpen(1200, 40, 'Divider: ruler')}
<path d="${ticks}" stroke="${c.line}" stroke-width="1"/>
<g font-family="${MONO}" font-size="10" fill="${c.line}">${labels}</g>
<path d="M600.5 2v22" stroke="${c.accent}" stroke-width="2"/>
</svg>`;
}

export function dividerZigzag() {
  const c = NEUTRAL;
  let d = 'M0 20';
  for (let x = 0; x < 1200; x += 16) d += `L${x + 8} ${x % 32 === 0 ? 12 : 28}L${x + 16} 20`;
  return `${svgOpen(1200, 40, 'Divider: zigzag')}
<path d="${d}" fill="none" stroke="${c.line}" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="600" cy="20" r="5" fill="${c.accent}"/>
</svg>`;
}

export function dividerHelix() {
  const c = NEUTRAL;
  const wl = 80, amp = 11;
  const strand = (phase) => {
    const p = [];
    for (let x = -wl; x <= 1200 + wl; x += 4) p.push(`${x} ${(20 + Math.sin((x / wl) * Math.PI * 2 + phase) * amp).toFixed(1)}`);
    return `M${p.join('L')}`;
  };
  let rungs = '';
  for (let x = -wl; x <= 1200 + wl; x += wl / 8) {
    const y1 = 20 + Math.sin((x / wl) * Math.PI * 2) * amp, y2 = 20 + Math.sin((x / wl) * Math.PI * 2 + Math.PI) * amp;
    rungs += `M${x} ${y1.toFixed(1)}V${y2.toFixed(1)}`;
  }
  return `${svgOpen(1200, 40, 'Divider: double helix. Animated.')}
<style>.h{animation:drift 4s linear infinite}@keyframes drift{to{transform:translateX(-${wl}px)}}${REDUCED}</style>
<g class="h"><path d="${rungs}" stroke="${c.line}" stroke-width="1" opacity="0.6"/>
<path d="${strand(0)}" fill="none" stroke="${c.accent}" stroke-width="2"/>
<path d="${strand(Math.PI)}" fill="none" stroke="${c.accent2}" stroke-width="2"/></g>
</svg>`;
}

/* ---------- more animated ---------- */

export function animBuildlog(input = {}) {
  const o = opts(input); const t = theme(o);
  const steps = (o.steps || []).filter(Boolean).slice(0, 6);
  const n = steps.length;
  const W = 720, H = 70 + (n + 1) * 26, T = 2 + n * 1.1 + 4;
  const at = (i) => ((1.2 + i * 1.1) / T) * 100;
  const css = [];
  const rowsSvg = steps.map((s, i) => {
    const a = at(i), b = a + (0.8 / T) * 100;
    css.push(`.r${i}{animation:r${i} ${T.toFixed(1)}s infinite}@keyframes r${i}{0%,${a.toFixed(1)}%{opacity:0}${(a + 0.1).toFixed(1)}%,96%{opacity:1}100%{opacity:0}}`);
    css.push(`.k${i}{animation:k${i} ${T.toFixed(1)}s infinite}@keyframes k${i}{0%,${b.toFixed(1)}%{opacity:0}${(b + 0.1).toFixed(1)}%,96%{opacity:1}100%{opacity:0}}`);
    css.push(`.s${i}{animation:s${i} ${T.toFixed(1)}s infinite}@keyframes s${i}{0%,${a.toFixed(1)}%{opacity:0}${(a + 0.1).toFixed(1)}%,${b.toFixed(1)}%{opacity:1}${(b + 0.1).toFixed(1)}%,100%{opacity:0}}`);
    const y = 76 + i * 26;
    return `<g class="r${i}"><text x="28" y="${y}" fill="${t.muted}">▸</text><text x="48" y="${y}" fill="${t.ink}"${fit(s, 15, 520, { mono: true })}>${esc(s)}</text></g>
<text class="s${i}" x="${W - 28}" y="${y}" text-anchor="end" fill="${t.accent}">…</text><text class="k${i}" x="${W - 28}" y="${y}" text-anchor="end" fill="${t.accent2}">✓ ${(0.3 + (hash(s) % 25) / 10).toFixed(1)}s</text>`;
  }).join('\n');
  const doneAt = at(n);
  css.push(`.done{animation:done ${T.toFixed(1)}s infinite}@keyframes done{0%,${doneAt.toFixed(1)}%{opacity:0}${(doneAt + 0.1).toFixed(1)}%,96%{opacity:1}100%{opacity:0}}`);
  const total = steps.reduce((sum, s) => sum + 0.3 + (hash(s) % 25) / 10, 0).toFixed(1);
  return `${svgOpen(W, H, `Build log: ${steps.join(', ')}, passed`)}
<style>${css.join('')}@media (prefers-reduced-motion: reduce){*{animation:none!important}[class^=s]{opacity:0}}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.panel}" stroke="${t.line}"/>
<g font-family="${MONO}" font-size="15">
<text x="28" y="40"><tspan fill="${t.accent2}">${esc(o.handle)}</tspan><tspan fill="${t.muted}">:~$ </tspan><tspan fill="${t.ink}">make readme</tspan></text>
${rowsSvg}
<text class="done" x="28" y="${76 + n * 26}" fill="${t.accent2}" font-weight="700">✓ build passed in ${total}s</text>
</g>
</svg>`;
}

export function animUptime(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 640, H = 92, n = 60, gap = 2.4, x0 = 24;
  const bw = (W - 2 * x0 - gap * (n - 1)) / n;
  const r = rng(hash(o.uptimeLabel));
  const bars = Array.from({ length: n }, (_, i) => {
    const v = r();
    const color = v > 0.985 ? '#D29922' : t.accent2;
    const d = (i * 0.02).toFixed(2);
    return `<rect class="b" style="animation-delay:${d}s" x="${(x0 + i * (bw + gap)).toFixed(1)}" y="44" width="${bw.toFixed(2)}" height="26" rx="1.5" fill="${color}"/>`;
  }).join('');
  return `${svgOpen(W, H, `${o.uptimeLabel}: ${o.uptime}`)}
<style>.b{transform-box:fill-box;transform-origin:bottom;animation:grow .5s cubic-bezier(.2,.7,.2,1) both}@keyframes grow{from{transform:scaleY(0)}}.live{animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.25}}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.panel}" stroke="${t.line}"/>
<circle class="live" cx="30" cy="25" r="5" fill="${t.accent2}"/>
<text x="44" y="30" font-family="${SANS}" font-size="15" fill="${t.ink}"${fit(o.uptimeLabel, 15, 420)}>${esc(o.uptimeLabel)}</text>
<text x="${W - 24}" y="31" text-anchor="end" font-family="${MONO}" font-size="17" font-weight="700" fill="${t.accent2}">${esc(o.uptime)}</text>
${bars}
<text x="${x0}" y="84" font-family="${MONO}" font-size="10" fill="${t.muted}">90 days ago</text>
<text x="${W - 24}" y="84" text-anchor="end" font-family="${MONO}" font-size="10" fill="${t.muted}">today</text>
</svg>`;
}

export function animRadar(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 520, H = 120, cx = 62, cy = 60, R = 44;
  const blip = [cx + 20, cy - 16];
  return `${svgOpen(W, H, `Based in ${o.location}, ${o.timezone}`)}
<style>.sw{transform-origin:${cx}px ${cy}px;animation:spin 4s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.bl{animation:blip 4s ease-out infinite}@keyframes blip{0%,8%{opacity:0}12%{opacity:1}60%,100%{opacity:.15}}${REDUCED}</style>
<defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.accent2}" stop-opacity="0"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0.55"/></linearGradient>
<clipPath id="disc"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>
<g fill="none" stroke="${t.line}"><circle cx="${cx}" cy="${cy}" r="${R}"/><circle cx="${cx}" cy="${cy}" r="${R * 0.62}"/><circle cx="${cx}" cy="${cy}" r="${R * 0.26}"/><path d="M${cx - R} ${cy}H${cx + R}M${cx} ${cy - R}V${cy + R}"/></g>
<g clip-path="url(#disc)"><path class="sw" d="M${cx} ${cy}L${cx + R} ${cy}A${R} ${R} 0 0 0 ${(cx + R * Math.cos(-0.9)).toFixed(1)} ${(cy + R * Math.sin(-0.9)).toFixed(1)}Z" fill="url(#w)"/></g>
<circle class="bl" cx="${blip[0]}" cy="${blip[1]}" r="4" fill="${t.accent}"/>
<text x="130" y="50" font-family="${MONO}" font-size="13" fill="${t.muted}">based in</text>
<text x="130" y="76" font-family="${SANS}" font-size="21" font-weight="600" fill="${t.ink}"${fit(o.location, 21, W - 160, { bold: true })}>${esc(o.location)}</text>
<text x="130" y="98" font-family="${MONO}" font-size="13" fill="${t.accent2}">${esc(o.timezone)}</text>
</svg>`;
}

/* ---------- round three: headers ---------- */

export function headerTransit(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, y = 212, x0 = 110, x1 = 1010;
  const stops = (o.stops || []).filter(Boolean).slice(0, 6);
  const n = Math.max(stops.length, 1);
  const gap = n > 1 ? (x1 - x0) / (n - 1) : 0;
  const sx = (i) => (n > 1 ? x0 + i * gap : (x0 + x1) / 2);
  const labelMax = n > 1 ? gap - 16 : 300;
  const initial = [...String(o.name).trim()][0] || '?';
  const stations = stops.map((s, i) => {
    const last = i === stops.length - 1;
    const x = sx(i);
    return `${last
      ? `<circle cx="${x}" cy="${y}" r="15" fill="${t.bg}" stroke="${t.accent}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="5" fill="${t.accent2}"/>`
      : `<circle cx="${x}" cy="${y}" r="9" fill="${t.bg}" stroke="${t.accent}" stroke-width="4"/>`}
<text x="${x}" y="${y + 42}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="${last ? 700 : 400}" fill="${last ? t.ink : t.muted}"${fit(s, 16, labelMax, { bold: last })}>${esc(s)}</text>`;
  }).join('\n');
  const end = sx(stops.length - 1);
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}. Stops so far: ${stops.join(', ')}`)}
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
<circle cx="96" cy="84" r="32" fill="${t.accent}"/>
<text x="96" y="97" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${t.bg}">${esc(initial.toUpperCase())}</text>
<text x="148" y="98" font-family="${SANS}" font-size="50" font-weight="700" fill="${t.ink}"${fit(o.name, 50, 640, { bold: true })}>${esc(o.name)}</text>
<text x="150" y="136" font-family="${SANS}" font-size="20" fill="${t.muted}"${fit(o.tagline, 20, 640)}>${esc(o.tagline)}</text>
<text x="${W - 60}" y="66" text-anchor="end" font-family="${MONO}" font-size="14" fill="${t.muted}">line @${esc(o.handle)}</text>
<path d="M${x0} ${y}H${end}" stroke="${t.accent}" stroke-width="10" stroke-linecap="round"/>
<path d="M${end + 24} ${y}H${W - 70}" stroke="${t.accent}" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 18" opacity="0.5"/>
<text x="${end}" y="${y - 30}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${t.accent2}">you are here</text>
<text x="${W - 70}" y="${y + 42}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${t.muted}">next ›</text>
${stations}
</svg>`;
}

export function headerKeycaps(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300;
  const chars = [...String(o.name).toUpperCase()].slice(0, 22);
  const units = chars.reduce((n, c) => n + (c === ' ' ? 0.5 : 1), 0) || 1;
  const pitch = Math.min(100, 1080 / units), s = pitch - 12;
  const paper = t === THEMES.paper;
  const skirt = paper ? mix(t.line, t.ink, 0.12) : mix(t.panel, t.ink, 0.14);
  const top = paper ? t.panel : mix(t.panel, t.ink, 0.06);
  const pressed = chars.length ? hash(o.name) % chars.length : -1;
  let x = 60;
  const caps = chars.map((c, i) => {
    if (c === ' ') { x += pitch / 2; return ''; }
    const down = i === pressed ? 4 : 0;
    const g = `<g transform="translate(${x.toFixed(1)} ${48 + down})">
<rect width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s * 0.14).toFixed(1)}" fill="${down ? t.accent : skirt}"/>
<rect x="${(s * 0.1).toFixed(1)}" y="${(s * 0.06).toFixed(1)}" width="${(s * 0.8).toFixed(1)}" height="${(s * 0.74).toFixed(1)}" rx="${(s * 0.1).toFixed(1)}" fill="${down ? mix(t.accent, '#FFFFFF', 0.18) : top}" stroke="${down ? 'none' : t.line}"/>
<text x="${(s / 2).toFixed(1)}" y="${(s * 0.56).toFixed(1)}" text-anchor="middle" font-family="${SANS}" font-size="${(s * 0.4).toFixed(1)}" font-weight="600" fill="${down ? '#FFFFFF' : t.ink}">${esc(c)}</text></g>`;
    x += pitch;
    return g;
  }).join('\n');
  const handle = `@${o.handle}`;
  const hw = Math.max(240, textWidth(handle, 18, { mono: true }) + 60);
  const hx = W - 60 - hw;
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<rect width="${W}" height="${H}" rx="10" fill="${t.bg}"/>
${caps}
<text x="62" y="226" font-family="${SANS}" font-size="22" fill="${t.muted}"${fit(o.tagline, 22, hx - 100)}>${esc(o.tagline)}</text>
<g transform="translate(${hx} 190)"><rect width="${hw}" height="58" rx="9" fill="${skirt}"/><rect x="8" y="4" width="${hw - 16}" height="42" rx="7" fill="${top}" stroke="${t.line}"/>
<text x="${hw / 2}" y="31" text-anchor="middle" font-family="${MONO}" font-size="18" fill="${t.accent}">${esc(handle)}</text></g>
</svg>`;
}

export function headerDiff(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300, gut = 112;
  const red = '#F85149', green = '#2EA043';
  const row = (y, h, fill, op) => `<rect x="1" y="${y}" width="${W - 2}" height="${h}" fill="${fill}" fill-opacity="${op}"/>`;
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}`)}
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs>
<g clip-path="url(#c)">
<rect width="${W}" height="${H}" fill="${t.panel}"/>
<rect width="${W}" height="44" fill="${t.bg}"/><path d="M0 44.5H${W}" stroke="${t.line}"/>
<g font-family="${MONO}" font-size="14">
<text x="24" y="28" fill="${t.ink}">about-me.md</text>
<text x="${W - 24}" y="28" text-anchor="end"><tspan fill="${green}">+1</tspan><tspan fill="${t.muted}">  </tspan><tspan fill="${red}">−1</tspan></text>
${row(45, 30, t.accent, 0.1)}<text x="24" y="65" fill="${t.muted}">@@ -1,3 +1,3 @@</text>
${row(75, 74, t.bg, 0)}
${row(149, 46, red, 0.14)}${row(195, 46, green, 0.16)}
<rect x="${gut}" y="149" width="4" height="46" fill="${red}"/><rect x="${gut}" y="195" width="4" height="46" fill="${green}"/>
<g fill="${t.muted}" text-anchor="end"><text x="44" y="122">1</text><text x="88" y="122">1</text><text x="44" y="177">2</text><text x="88" y="223">2</text><text x="44" y="272">3</text><text x="88" y="272">3</text></g>
<path d="M${gut - 8} 45V${H}" stroke="${t.line}"/>
</g>
<text x="${gut + 24}" y="128" font-family="${SANS}" font-size="50" font-weight="700" fill="${t.ink}"${fit(o.name, 50, W - gut - 80, { bold: true })}>${esc(o.name)}</text>
<g font-family="${MONO}" font-size="19">
<text x="${gut + 24}" y="179" fill="${t.muted}"${fit(`- ${o.was}`, 19, W - gut - 80, { mono: true })}>- ${esc(o.was)}</text>
<text x="${gut + 24}" y="225" fill="${t.ink}"${fit(`+ ${o.tagline}`, 19, W - gut - 80, { mono: true })}>+ ${esc(o.tagline)}</text>
<text x="${gut + 24}" y="273" font-size="15" fill="${t.accent}">  github.com/${esc(o.handle)}</text>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${t.line}"/>
</g>
</svg>`;
}

export function headerPostmark(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 1200, H = 300;
  const env = t === THEMES.paper ? '#FFFFFF' : t.panel;
  // airmail border: alternating parallelograms along the top and bottom edges
  let stripes = '';
  for (let i = -1, x = -20; x < W + 20; i++, x += 36) {
    const c = i % 2 ? t.accent : t.accent2;
    stripes += `<path d="M${x} 0h22l-14 14h-22zM${x + 14} ${H}h22l-14 -14h-22z" fill="${c}"/>`;
  }
  const sx = 1006, sy = 46, sw = 128, sh = 152;
  let perf = '';
  for (let x = sx + 8; x < sx + sw; x += 12) perf += `<circle cx="${x}" cy="${sy}" r="4"/><circle cx="${x}" cy="${sy + sh}" r="4"/>`;
  for (let y = sy + 8; y < sy + sh; y += 12) perf += `<circle cx="${sx}" cy="${y}" r="4"/><circle cx="${sx + sw}" cy="${y}" r="4"/>`;
  const pcx = 928, pcy = 150, pr = 62;
  const wavy = [0, 1, 2, 3, 4].map((k) => {
    const yy = pcy - 36 + k * 18;
    let d = `M${pcx - pr - 250} ${yy}`;
    for (let x = pcx - pr - 250; x < pcx - pr + 4; x += 20) d += `q5 -7 10 0t10 0`;
    return d;
  }).join('');
  const place = String(o.location).toUpperCase();
  const initial = [...String(o.name).trim()][0] || '@';
  return `${svgOpen(W, H, `${o.name}: ${o.tagline}. Posted from ${o.location}.`)}
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath>
<path id="arcT" d="M${pcx - pr + 13} ${pcy}a${pr - 13} ${pr - 13} 0 0 1 ${2 * (pr - 13)} 0"/><path id="arcB" d="M${pcx - pr + 25} ${pcy}a${pr - 25} ${pr - 25} 0 0 0 ${2 * (pr - 25)} 0"/></defs>
<g clip-path="url(#c)">
<rect width="${W}" height="${H}" fill="${env}"/>${stripes}
<g fill="${env}"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${t.accent}"/>${perf}</g>
<rect x="${sx + 10}" y="${sy + 10}" width="${sw - 20}" height="${sh - 20}" fill="none" stroke="${env}" stroke-width="1.5"/>
<text x="${sx + sw / 2}" y="${sy + 98}" text-anchor="middle" font-family="${SANS}" font-size="68" font-weight="700" fill="${env}">${esc(initial.toUpperCase())}</text>
<text x="${sx + sw / 2}" y="${sy + 130}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${env}">README POST</text>
<g fill="none" stroke="${t.ink}" stroke-opacity="0.55" stroke-width="2"><path d="${wavy}"/>
<circle cx="${pcx}" cy="${pcy}" r="${pr}"/><circle cx="${pcx}" cy="${pcy}" r="${pr - 26}"/></g>
<g font-family="${MONO}" font-size="11" fill="${t.ink}" fill-opacity="0.7" letter-spacing="1">
<text text-anchor="middle"><textPath href="#arcT" startOffset="50%"${fit(place, 11, 150, { mono: true })}>${esc(place)}</textPath></text>
<text text-anchor="middle"><textPath href="#arcB" startOffset="50%">${esc(String(o.timezone).toUpperCase())}</textPath></text>
<text x="${pcx}" y="${pcy + 5}" text-anchor="middle" font-size="13" font-weight="700">@</text></g>
</g>
<g font-family="${SANS}">
<text x="72" y="96" font-family="${MONO}" font-size="14" fill="${t.muted}">to</text>
<text x="70" y="150" font-size="52" font-weight="700" fill="${t.ink}"${fit(o.name, 52, 560, { bold: true })}>${esc(o.name)}</text>
<text x="72" y="190" font-size="20" fill="${t.muted}"${fit(o.tagline, 20, 560)}>${esc(o.tagline)}</text>
<path d="M72 222H640M72 252H460" stroke="${t.line}" stroke-width="1.2"/>
<text x="72" y="244" font-family="${MONO}" font-size="15" fill="${t.accent}">github.com/${esc(o.handle)}</text>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${t.line}"/>
</svg>`;
}

/* ---------- round three: dividers ---------- */

const BRAILLE = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356' };

export function dividerBraille(input = {}) {
  const c = NEUTRAL;
  const phrase = (input.phrase || 'read me').toLowerCase();
  const cell = 26, space = 30, dot = 8;
  let x = 0, dots = '';
  for (const ch of phrase) {
    if (!BRAILLE[ch]) { x += space; continue; }
    for (let d = 1; d <= 6; d++) {
      const cx = x + (d > 3 ? dot : 0), cy = 12 + ((d - 1) % 3) * dot;
      dots += BRAILLE[ch].includes(String(d)) ? `<circle cx="${cx}" cy="${cy}" r="2.8" fill="${c.accent}"/>` : `<circle cx="${cx}" cy="${cy}" r="1.1" fill="${c.line}"/>`;
    }
    x += cell;
  }
  const w = x - cell + dot, off = (1200 - w) / 2;
  return `${svgOpen(1200, 40, `Divider: “${phrase}” in braille`)}
<path d="M0 20H${(off - 28).toFixed(1)}M${(off + w + 28).toFixed(1)} 20H1200" stroke="${c.line}" stroke-width="1"/>
<g transform="translate(${off.toFixed(1)} 0)">${dots}</g></svg>`;
}

export function dividerStitch() {
  const c = NEUTRAL;
  const x = (cx) => `M${cx - 6} 14l12 12M${cx + 6} 14l-12 12`;
  return `${svgOpen(1200, 40, 'Divider: running stitch')}
<path d="M8 20H560M640 20H1192" stroke="${c.line}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="14 9"/>
<path d="${x(578)}${x(600)}${x(622)}" stroke="${c.accent}" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;
}

export function dividerRail() {
  const c = NEUTRAL;
  let ties = '';
  for (let x = 4; x < 1200; x += 15) ties += `M${x} 9v22`;
  return `${svgOpen(1200, 40, 'Divider: railway track')}
<path d="${ties}" stroke="${c.line}" stroke-width="5" opacity="0.45"/>
<path d="M0 14.5H1200M0 25.5H1200" stroke="${c.line}" stroke-width="2"/>
<path d="M589 9v22M604 9v22" stroke="${c.accent}" stroke-width="5"/>
</svg>`;
}

export function dividerWaveform() {
  const c = NEUTRAL;
  const r = rng(424242);
  const n = 200, pitch = 6, x0 = 0;
  let bars = '';
  for (let i = 0; i < n; i++) {
    const env = 0.35 + 0.65 * Math.abs(Math.sin(i / 13)) * (0.6 + 0.4 * Math.sin(i / 41));
    const h = Math.max(2, Math.round(env * (6 + r() * 26)));
    bars += `M${x0 + i * pitch + 2} ${20 - h / 2}v${h}`;
  }
  return `${svgOpen(1200, 40, 'Divider: audio waveform with a moving playhead. Animated.')}
<style>.ph{transform:translateX(480px);animation:play 12s linear infinite}@keyframes play{from{transform:translateX(0)}to{transform:translateX(1200px)}}${REDUCED}</style>
<defs><clipPath id="played"><rect class="ph" x="-1200" width="1200" height="40"/></clipPath></defs>
<path d="${bars}" stroke="${c.line}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
<path d="${bars}" stroke="${c.accent}" stroke-width="3" stroke-linecap="round" clip-path="url(#played)"/>
<path class="ph" d="M0 2V38" stroke="${c.accent2}" stroke-width="2"/>
</svg>`;
}

/* ---------- round three: animated ---------- */

const FLAP_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function animSplitflap(input = {}) {
  const o = opts(input); const t = theme(o);
  const rows = (o.board || []).filter(Boolean).slice(0, 5).map((l) => String(l).toUpperCase().slice(0, 24).padEnd(24));
  const cols = 24, cw = 23, ch = 34, pitch = 26, k = 5;
  const W = 28 * 2 + cols * pitch - 3, top = 58, rowH = ch + 10;
  const H = top + rows.length * rowH + 14;
  const cellBg = t === THEMES.paper ? '#1F2630' : mix(t.bg, '#000000', 0.45);
  const glyph = '#F3F1EA';
  const defs = [], cells = [];
  rows.forEach((line, r) => {
    const y = top + r * rowH;
    defs.push(`<clipPath id="row${r}">${Array.from({ length: cols }, (_, i) => `<rect x="${28 + i * pitch}" y="${y}" width="${cw}" height="${ch}" rx="3"/>`).join('')}</clipPath>`);
    let g = '';
    [...line].forEach((chr, i) => {
      const x = 28 + i * pitch;
      g += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="3" fill="${cellBg}"/>`;
      if (chr === ' ') return;
      const seed = hash(`${line}${i}${r}`);
      const stack = [chr, ...Array.from({ length: k }, (_, j) => FLAP_GLYPHS[(seed >>> (j * 3)) % FLAP_GLYPHS.length])];
      const delay = (0.4 + i * 0.045 + r * 0.3).toFixed(2);
      g += `<g class="f" style="animation-delay:${delay}s">${stack.map((s, j) => `<text x="${x + cw / 2}" y="${y + 24 + j * ch}">${esc(s)}</text>`).join('')}</g>`;
    });
    cells.push(`<g clip-path="url(#row${r})">${g}<path d="M28 ${y + ch / 2}H${W - 28}" stroke="#000000" stroke-width="1.2" opacity="0.55"/></g>`);
  });
  return `${svgOpen(W, H, `Departures: ${rows.map((x) => x.trim()).join('; ')}`)}
<style>.f{animation:flap ${(k * 0.08).toFixed(2)}s steps(${k}) both}@keyframes flap{from{transform:translateY(-${k * ch}px)}to{transform:translateY(0)}}${REDUCED}</style>
<defs>${defs.join('')}</defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.panel}" stroke="${t.line}"/>
<text x="28" y="36" font-family="${SANS}" font-size="16" font-weight="700" fill="${t.ink}" letter-spacing="2">DEPARTURES</text>
<text x="${W - 28}" y="36" text-anchor="end" font-family="${MONO}" font-size="13" fill="${t.muted}">@${esc(o.handle)}</text>
<g font-family="${MONO}" font-size="21" font-weight="700" fill="${glyph}" text-anchor="middle">
${cells.join('\n')}
</g>
</svg>`;
}

export function animKanban(input = {}) {
  const o = opts(input); const t = theme(o);
  const tasks = (o.tasks || []).filter(Boolean).slice(0, 4);
  const n = tasks.length;
  const W = 720, colW = 224, gapC = 12, x0 = 18, cardH = 36, y0 = 58, rowH = 44;
  const H = y0 + Math.max(n, 1) * rowH + 12;
  const colX = (c) => x0 + c * (colW + gapC);
  const base = (i) => (i === 0 ? 2 : i === 1 ? 1 : 0);
  const step = 1.6, T = 1.2 + n * step + step + 2.4;
  const pc = (s) => ((s / T) * 100).toFixed(1);
  const css = [], cards = [];
  tasks.forEach((task, i) => {
    const dx = (c) => (c - base(i)) * (colW + gapC);
    const a = 1.2 + i * step, b = a + step;
    css.push(`.c${i}{animation:c${i} ${T.toFixed(1)}s ease-in-out infinite}@keyframes c${i}{0%{transform:translateX(${dx(0)}px);opacity:0}3%,${pc(a)}%{transform:translateX(${dx(0)}px);opacity:1}${pc(a + 0.45)}%,${pc(b)}%{transform:translateX(${dx(1)}px)}${pc(b + 0.45)}%,94%{transform:translateX(${dx(2)}px);opacity:1}99%,100%{transform:translateX(${dx(2)}px);opacity:0}}`);
    css.push(`.k${i}{opacity:${base(i) === 2 ? 1 : 0};animation:k${i} ${T.toFixed(1)}s infinite}@keyframes k${i}{0%,${pc(b + 0.45)}%{opacity:0}${pc(b + 0.5)}%,94%{opacity:1}99%,100%{opacity:0}}`);
    const x = colX(base(i)), y = y0 + i * rowH;
    cards.push(`<g class="c${i}"><rect x="${x}" y="${y}" width="${colW}" height="${cardH}" rx="6" fill="${t.panel}" stroke="${t.line}"/><rect x="${x}" y="${y + 8}" width="3" height="${cardH - 16}" rx="1.5" fill="${t.accent}"/>
<text x="${x + 16}" y="${y + 23}"${fit(task, 14, colW - 52)}>${esc(task)}</text><text class="k${i}" x="${x + colW - 14}" y="${y + 23}" text-anchor="end" fill="${t.accent2}" font-weight="700">✓</text></g>`);
  });
  return `${svgOpen(W, H, `Board: ${tasks.map((x, i) => `${x} (${['to do', 'doing', 'done'][base(i)]})`).join(', ')}`)}
<style>${css.join('')}${REDUCED}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.bg}" stroke="${t.line}"/>
${[0, 1, 2].map((c) => `<rect x="${colX(c) - 6}" y="12" width="${colW + 12}" height="${H - 24}" rx="8" fill="${mix(t.bg, t.ink, 0.04)}"/>`).join('')}
<g font-family="${SANS}" font-size="13" font-weight="600" fill="${t.muted}">${['To do', 'Doing', 'Done'].map((l, c) => `<text x="${colX(c) + 4}" y="40">${l}</text>`).join('')}</g>
<g font-family="${SANS}" font-size="14" fill="${t.ink}">
${cards.join('\n')}
</g>
</svg>`;
}

export function animFocus(input = {}) {
  const o = opts(input); const t = theme(o);
  const W = 520, H = 120, cx = 62, cy = 60, R = 40, C = 2 * Math.PI * R;
  const nums = Array.from({ length: 26 }, (_, i) => `<text x="${cx}" y="${cy + 7 + i * 24}">${String(25 - i).padStart(2, '0')}</text>`).join('');
  return `${svgOpen(W, H, `Focus timer: ${o.playing}`)}
<style>.ring{stroke-dasharray:${C.toFixed(1)};animation:drain 26s linear infinite}@keyframes drain{from{stroke-dashoffset:0}96%,to{stroke-dashoffset:${C.toFixed(1)}}}.n{animation:count 26s steps(25) infinite}@keyframes count{from{transform:translateY(0)}96%,to{transform:translateY(-600px)}}.dot{animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.3}}${REDUCED}</style>
<defs><clipPath id="digits"><rect x="${cx - 24}" y="${cy - 14}" width="48" height="27"/></clipPath></defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.line}"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.line}" stroke-width="7"/>
<circle class="ring" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.accent}" stroke-width="7" stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})"/>
<g clip-path="url(#digits)"><g class="n" font-family="${MONO}" font-size="21" font-weight="700" fill="${t.ink}" text-anchor="middle">${nums}</g></g>
<text x="${cx}" y="${cy + 24}" text-anchor="middle" font-family="${MONO}" font-size="9" fill="${t.muted}">MIN</text>
<circle class="dot" cx="136" cy="45" r="4" fill="${t.accent2}"/>
<text x="148" y="50" font-family="${MONO}" font-size="13" fill="${t.muted}">focus session, do not disturb</text>
<text x="132" y="80" font-family="${SANS}" font-size="21" font-weight="600" fill="${t.ink}"${fit(o.playing, 21, W - 160, { bold: true })}>${esc(o.playing)}</text>
</svg>`;
}

export const GENERATORS = {
  'header-blueprint': headerBlueprint,
  'header-contour': headerContour,
  'header-shell': headerShell,
  'header-signal': headerSignal,
  'header-ledger': headerLedger,
  'header-spectrum': headerSpectrum,
  'header-punchcard': headerPunchcard,
  'header-skyline': headerSkyline,
  'header-receipt': headerReceipt,
  'header-orbit': headerOrbit,
  'header-transit': headerTransit,
  'header-keycaps': headerKeycaps,
  'header-diff': headerDiff,
  'header-postmark': headerPostmark,
  'divider-trace': dividerTrace,
  'divider-wave': dividerWave,
  'divider-dots': dividerDots,
  'divider-scan': dividerScan,
  'divider-morse': dividerMorse,
  'divider-notch': dividerNotch,
  'divider-contrib': dividerContrib,
  'divider-ruler': dividerRuler,
  'divider-zigzag': dividerZigzag,
  'divider-helix': dividerHelix,
  'divider-braille': dividerBraille,
  'divider-stitch': dividerStitch,
  'divider-rail': dividerRail,
  'divider-waveform': dividerWaveform,
  'anim-typing': animTyping,
  'anim-available': animAvailable,
  'anim-marquee': animMarquee,
  'anim-equalizer': animEqualizer,
  'anim-progress': animProgress,
  'anim-commit': animCommit,
  'anim-buildlog': animBuildlog,
  'anim-uptime': animUptime,
  'anim-radar': animRadar,
  'anim-splitflap': animSplitflap,
  'anim-kanban': animKanban,
  'anim-focus': animFocus,
};
