// Renders the gallery page to static HTML at build time, so the catalog is in the document
// before any script runs: faster first paint, no layout shift, readable without JavaScript.
// site/app.js only adds behaviour (copy, style switch, filter, builder) to this markup.

import { THEMES, DEFAULTS, GENERATORS, fieldsFor } from '../src/svg.mjs';
import { assemble, todoHtml, DEFAULT_STATE, defaultOrder } from '../src/assemble.mjs';
import { esc, mdImg, MAKER_DEFAULTS, makerUrl, makerAlt } from '../src/snippet.mjs';

// What a tile reserves before it renders when site/tile-heights.json has no height for it, as rendered
// height in px. The page gets these as CSS custom properties (--fb-*, used by styles.css for
// contain-intrinsic-size), and a deferred shelf adds them up to reserve its room.
export const FALLBACK = { badge: 82, noted: 131, figure: 315, divider: 180, block: 525, layout: 920 };
// contain-intrinsic-size leaves out padding, and badge tiles have 20px of it.
const BADGE_PAD = 20;
// The row gap after each item in a deferred shelf (the shelves' gap in styles.css).
const ROW_GAP = { figure: 40, divider: 28 };
const sizeKind = (e) => (e.kind === 'badge' ? (e.note ? 'noted' : 'badge') : e.category === 'dividers' ? 'divider' : e.kind === 'block' || e.kind === 'layout' ? e.kind : 'figure');
export const fallbackCss = () => `<style>:root{${Object.entries(FALLBACK).map(([k, v]) => `--fb-${k}:${k === 'badge' || k === 'noted' ? v - BADGE_PAD : v}px`).join(';')}}</style>`;

// This repository's assets as paths the deployed site serves itself (assets/ sits beside it), and the
// width and height attributes for an image whose size the build recorded.
function imageHelpers({ raw, sizes }) {
  return {
    local: (url) => (url && url.startsWith(`${raw}/assets/`) ? url.slice(raw.length + 1) : url),
    dims: (url) => { const d = sizes[url]; return d ? ` width="${d[0]}" height="${d[1]}"` : ''; },
  };
}

// A theme's swatch, as the builder's chips and the assembler's radios show it.
const swatch = (th) => `<span class="swatch" style="--a:${THEMES[th].bg};--b:${THEMES[th].accent}" aria-hidden="true"></span>`;

const SHORT = { languages: 'Languages', frameworks: 'Frameworks', tools: 'Tools', socials: 'Socials', status: 'Status', cards: 'Stats cards', headers: 'Headers', dividers: 'Dividers', animated: 'Animated', sections: 'Sections', layouts: 'Layouts' };
const BADGE_CATS = new Set(['languages', 'frameworks', 'tools', 'socials', 'status']);
// What a drawer's count is counting.
const UNIT = { languages: 'badges', frameworks: 'badges', tools: 'badges', socials: 'badges', status: 'badges', cards: 'cards', headers: 'designs', dividers: 'dividers', animated: 'animations', sections: 'sections', layouts: 'layouts' };

// Inline markdown used in intros: `code` and [text](url).
function inlineMd(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

// GitHub's rendered HTML, adjusted for the gallery: sized images, local asset paths,
// <picture> sources pinned to the stage, no dead in-page anchors.
export function makeRewriter({ raw, sizes }) {
  const { local, dims } = imageHelpers({ raw, sizes });
  return (html) => html
    // GitHub wraps each heading with a hidden permalink; the gallery hides those, so drop them from the DOM.
    .replace(/<div class="markdown-heading"[^>]*>(<h(\d)[^>]*>[^]*?<\/h\2>)<a [^>]*class="anchor"[^>]*>(?:<span[^>]*><\/span>)?<\/a><\/div>/g, '$1')
    .replace(/<img ([^>]*?)src="([^"]+)"([^>]*)>/g, (m, pre, src, post) => {
      const url = src.replace(/&amp;/g, '&');
      // Size badges that carry no size of their own, so they don't shift the page as they load.
      const attrs = pre + post;
      const d = sizes[url];
      let size = '';
      if (!/\b(width|height)=/.test(attrs)) size = dims(url);
      else if (d && !/\bheight=/.test(attrs)) {
        // Width only, e.g. width="100%": reserve the height with the image's ratio. GitHub already puts
        // style="max-width: 100%;" on every image, and browsers ignore a second style attribute, so the
        // ratio goes into that one.
        const ratio = `aspect-ratio:${d[0]}/${d[1]};height:auto`;
        const merge = (a) => a.replace(/\bstyle="([^"]*)"/, (_, v) => `style="${v.trim() ? `${v.trim().replace(/;?$/, ';')}` : ''}${ratio}"`);
        if (/\bstyle="/.test(pre)) pre = merge(pre);
        else if (/\bstyle="/.test(post)) post = merge(post);
        else size = ` style="${ratio}"`;
      }

      return `<img ${pre}src="${esc(local(url))}"${post}${size} loading="lazy" decoding="async">`;
    })
    .replace(/<source ([^>]*?)media="([^"]*prefers-color-scheme:\s*(dark|light)[^"]*)"([^>]*?)srcset="([^"]+)"/g,
      (m, a, media, scheme, b, srcset) => `<source ${a}media="${scheme === 'light' ? 'all' : 'not all'}" data-scheme="${scheme}"${b}srcset="${esc(local(srcset.replace(/&amp;/g, '&')))}"`)
    .replace(/ lang="[^"]*"/g, '') // GitHub tags fenced code with lang="text", which is not a language code
    .replace(/<a ([^>]*?)href="#[^"]*"/g, '<a $1')
    .replace(/<themed-picture[^>]*>|<\/themed-picture>/g, '');
}

export function renderSite({ template, raw, elements, categories, sizes, heights = {} }) {
  const { local, dims } = imageHelpers({ raw, sizes });
  const byCat = {};
  for (const e of elements) (byCat[e.category] ||= []).push(e);
  // Each tile's rendered height at desktop and phone widths (site/tile-heights.json, written by
  // scripts/measure-tiles.mjs), reserved by styles.css until the tile renders.
  const reserve = (e) => {
    const h = heights[e.id];
    return h ? ` style="--ih:${h[0]}px;--ih-m:${h[1]}px"` : '';
  };

  /* ---------- index ---------- */
  let index = '';
  let inBadges = false;
  for (const cat of categories) {
    const n = (byCat[cat.key] || []).length;
    const badge = BADGE_CATS.has(cat.key);
    if (badge && !inBadges) index += '<li class="index-group" aria-hidden="true">Badges</li>';
    inBadges = badge;
    index += `<li${badge ? ' class="index-sub"' : ''}><a href="#${cat.key}"><span>${badge ? `<span class="visually-hidden">Badges: </span>` : ''}${SHORT[cat.key] || esc(cat.title)}</span><span class="visually-hidden">, </span><span class="count">${n}</span></a></li>`;
  }

  /* ---------- tiles ---------- */
  const badgeTile = (e) => {
    // app.js formats the snippets from these attributes with src/snippet.mjs, as the build does.
    // Rows are a large share of the page, so nothing is repeated: the snippet URL is only written out
    // when it differs from the preview (live badges preview a demo repository), and the filter reads
    // the name from data-alt.
    return `<article class="tile tile-badge${e.note ? ' tile-noted' : ''}" id="${e.id}" data-alt="${esc(e.name)}"${e.snippetUrl !== e.preview ? ` data-src="${esc(e.snippetUrl)}"` : ''}${e.link ? ` data-link="${esc(e.link)}"` : ''}>
<div class="stage"><img src="${esc(e.preview)}" alt=""${dims(e.preview)} loading="lazy" data-shields></div>
<h3>${esc(e.name)}</h3>${e.live ? '<span class="tag" title="Reads live data from GitHub">live</span>' : ''}<button type="button" class="btn btn-sm" data-copy="md" aria-label="Copy Markdown for ${esc(e.name)}">Markdown</button><button type="button" class="btn btn-sm btn-quiet" data-copy="html" aria-label="Copy HTML for ${esc(e.name)}">HTML</button>
${e.note ? `<p class="note">${esc(e.note)}</p>` : ''}</article>`;
  };

  const imageTile = (e) => {
    const themes = e.themes || [];
    const chips = themes.length > 1
      ? `<div class="chips" role="group" aria-label="${esc(e.name)} theme">${themes.map((t, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-theme-url="${esc(t.url)}">${swatch(t.theme)}${t.theme}</button>`).join('')}</div>`
      : '';
    const actions = [
      `<button type="button" class="btn btn-sm" data-copy="snippet" aria-label="Copy snippet for ${esc(e.name)}">Copy snippet</button>`,
      e.custom ? `<button type="button" class="btn btn-sm btn-quiet" data-customize="${e.id}">Put my text in it<span class="visually-hidden">: ${esc(e.name)}</span></button>` : '',
      !e.custom && themes.length ? `<a class="btn btn-sm btn-quiet" href="${esc(local(themes[0].url))}" download="${e.id}.svg" data-download>Download<span class="visually-hidden"> ${esc(e.name)}</span></a>` : '',
    ].join('');
    const service = e.service ? `<p class="blurb">Served by <a href="${esc(e.serviceUrl)}">${esc(e.service)}</a>, which you can also host yourself.</p>` : '';
    return `<article class="tile tile-image tile-${e.category}" id="${e.id}" data-name="${esc(`${e.name} ${e.service || ''} ${e.blurb || ''}`.toLowerCase())}" data-first="${esc(themes[0]?.url || '')}"${reserve(e)}>
<div class="stage"><img src="${esc(local(e.preview))}" alt=""${dims(e.preview)} loading="lazy" decoding="async"${e.width ? ` style="--w:${e.width}px"` : ''}></div>
<div class="spec"><h3>${esc(e.name)}</h3>${chips}<div class="actions">${actions}</div>
${e.blurb ? `<p class="blurb">${esc(e.blurb)}</p>` : ''}${service}
<details class="source"><summary>Show snippet</summary><pre class="snippet"><code>${esc(e.markdown)}</code></pre></details></div></article>`;
  };

  const rewriteRendered = makeRewriter({ raw, sizes });

  // Template previews are a third of the page's elements. They ship inside <noscript>: with scripting
  // on that is plain text, and app.js builds the preview when the tile is released; with scripting
  // off the browser renders it as usual.
  const blockTile = (e) => `<article class="tile tile-block tile-${e.kind}" id="${e.id}" data-name="${esc(`${e.name} ${e.blurb}`.toLowerCase())}"${reserve(e)}>
<div class="spec"><h3>${esc(e.name)}</h3><button type="button" class="btn btn-sm" data-copy="source" aria-label="Copy Markdown for ${esc(e.name)}">Copy Markdown</button>
<p class="blurb">${esc(e.blurb)}</p></div>
<div class="stage stage-doc"><noscript class="doc"><div class="markdown-body">${rewriteRendered(e.rendered)}</div></noscript></div>
<details class="source"><summary>Show source</summary><pre class="snippet"><code>${esc(e.markdown)}</code></pre></details></article>`;

  const tile = (e) => (e.kind === 'badge' ? badgeTile(e) : e.kind === 'block' || e.kind === 'layout' ? blockTile(e) : imageTile(e));

  // Badge rows below the first shelf are most of the page's elements. They ship inside one <noscript>
  // per shelf: with scripting on that is plain text, and app.js builds the rows when the shelf comes
  // near the viewport; with scripting off the browser shows them as usual.
  // Every shelf after Languages is deferred, except Sections and Layouts: their previews already sit in
  // a <noscript> of their own, and one noscript cannot hold another.
  const deferRows = (key) => key !== 'languages' && key !== 'sections' && key !== 'layouts';
  // The height of one item plus its row gap, measured where there is a measurement (desktop, or phone
  // with phone set) and the fallback otherwise, so a deferred shelf reserves about the room its parts
  // will take: the sum over the shelf's columns (--cols in styles.css).
  const itemHeight = (e, phone) => (heights[e.id]?.[phone ? 1 : 0] || FALLBACK[sizeKind(e)]) + (ROW_GAP[sizeKind(e)] || 0);
  const sum = (list, phone) => list.reduce((n, e) => n + itemHeight(e, phone), 0);
  let shelves = '';
  for (const cat of categories) {
    const list = byCat[cat.key] || [];
    const kind = list[0]?.kind || 'misc';
    shelves += `<section class="shelf shelf-${kind}" id="${cat.key}" aria-labelledby="${cat.key}-h">
<header class="shelf-head"><h2 id="${cat.key}-h">${esc(cat.title)}</h2><span class="shelf-count">${list.length} ${UNIT[cat.key] || 'parts'}</span><p>${inlineMd(cat.intro)}</p></header>
${deferRows(cat.key) ? `<div class="grid" style="--h:${sum(list)}px;--h-m:${sum(list, true)}px"><noscript class="rows">${list.map(tile).join('\n')}</noscript></div>` : `<div class="grid">${list.map(tile).join('\n')}</div>`}
<p class="empty" hidden>No parts here match the filter.</p></section>\n`;
  }

  /* ---------- builder data ---------- */
  const custom = elements.filter((e) => e.custom).map((e) => ({ id: e.id, name: e.name, category: e.category, themes: e.themes.map((t) => t.theme) }));
  const options = ['headers', 'animated'].map((c) => `<optgroup label="${c === 'headers' ? 'Headers' : 'Animated'}">${custom.filter((x) => x.category === c).map((x) => `<option value="${x.id}"${x.id === 'header-blueprint' ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
  // The first preview is inlined rather than an <img>: an SVG image is its own document, and setting
  // up fonts for its text cost about 70 ms of main thread on a throttled phone. Inline, it shares the
  // page's fonts. The builder swaps in an <img> once someone changes it.
  // The first design's theme chips and inputs, as app.js would draw them, filled with DEFAULTS.
  const first = custom.find((x) => x.id === 'header-blueprint');
  const builderThemes = `<span class="field-label" aria-hidden="true">Theme</span>${first.themes.map((th, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${swatch(th)}${th}</button>`).join('')}`;
  const builderFields = fieldsFor(first.id).map(([key, label, type]) => `<label class="field"><span>${esc(label)}</span><input type="text" spellcheck="false" value="${esc(DEFAULTS[key])}" data-key="${key}" data-type="${type}"></label>`).join('\n          ');
  const heroSvg = GENERATORS['header-blueprint']({ theme: 'night' }).replace('<svg ', '<svg style="display:block;width:100%;height:auto" ');

  /* ---------- badge maker ---------- */
  const slugs = [...new Set(elements.map((e) => (e.preview || '').match(/[?&]logo=([a-z0-9]+)/)?.[1]).filter(Boolean))].sort();
  // The badge maker starts out showing MAKER_DEFAULTS (src/snippet.mjs), which app.js also builds from.
  const M = MAKER_DEFAULTS;
  const makerSrc = makerUrl(M);
  const maker = `<section class="shelf shelf-maker" id="badge-maker" aria-labelledby="badge-maker-h">
<header class="shelf-head"><h2 id="badge-maker-h">Badge maker</h2><p>For anything not in the drawers above. The logo field takes a <a href="https://simpleicons.org">Simple Icons</a> slug and suggests the ${slugs.length} used here.</p></header>
<form class="maker" id="maker" autocomplete="off">
<div class="maker-fields">
<label class="field"><span>Label</span><input name="label" type="text" value="${esc(M.label)}" spellcheck="false"></label>
<label class="field"><span>Message</span><input name="message" type="text" value="${esc(M.message)}" spellcheck="false"></label>
<label class="field"><span>Color</span><span class="color-pair"><input name="colorPick" type="color" value="#${M.color.toLowerCase()}" aria-label="Pick a color"><input name="color" type="text" value="${M.color}" spellcheck="false" aria-label="Color as hex" maxlength="7" pattern="#?[0-9a-fA-F]{6}" aria-describedby="maker-color-hint"></span><span class="maker-hint" id="maker-color-hint" hidden>Use six hex digits, like 2F5BEA.</span></label>
<label class="field"><span>Logo (optional)</span><input name="logo" type="text" value="${esc(M.logo)}" list="logo-slugs" spellcheck="false"></label>
<label class="field"><span>Logo color</span><input name="logoColor" type="text" value="${esc(M.logoColor)}" spellcheck="false"></label>
<label class="field"><span>Style</span><select name="style">${['for-the-badge', 'flat', 'flat-square', 'plastic', 'social'].map((x) => `<option${x === M.style && x !== 'for-the-badge' ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
<label class="field field-wide"><span>Link (optional)</span><input name="link" type="url" placeholder="https://github.com/YOUR_HANDLE" spellcheck="false"></label>
</div>
<div class="maker-out"><div class="stage stage-maker"><img id="maker-img" alt="Your badge preview" src="${esc(makerSrc)}"${dims(makerSrc)} loading="lazy"></div>
<pre class="snippet"><code id="maker-code">${esc(mdImg(makerAlt(M), makerSrc))}</code></pre>
<div class="actions"><button type="button" class="btn btn-sm" id="maker-copy-md">Copy Markdown</button><button type="button" class="btn btn-sm btn-quiet" id="maker-copy-html">Copy HTML</button></div></div>
<datalist id="logo-slugs">${slugs.map((x) => `<option value="${x}">`).join('')}</datalist>
</form></section>`;

  return template
    .replace('<!--TILE-SIZES-->', () => fallbackCss())
    .replace('<!--BADGE-MAKER-->', () => maker)
    .replace('<!--INDEX-->', () => index)
    .replace('<!--SHELVES-->', () => shelves)
    .replace('<!--DESIGNS-->', () => options)
    .replace('<!--BUILDER-IMG-->', () => heroSvg)
    .replace('<!--THEME-CHIPS-->', () => builderThemes)
    .replace('<!--FIELDS-->', () => builderFields)
    .replace('<!--BUILDER-DATA-->', () => `<script type="application/json" id="builder-data">${JSON.stringify({ raw, designs: custom }).replace(/</g, '\\u003c')}</script>`)
    .replace(/<!--COUNT-->/g, String(elements.length));
}

/* ---------- README assembler page ---------- */

export function renderAssembler({ template, raw, elements, sizes }) {
  const rewrite = makeRewriter({ raw, sizes });
  const of = (cat) => elements.filter((e) => e.category === cat);
  const data = {
    raw,
    headers: Object.fromEntries(of('headers').map((e) => [e.id, { name: e.name, alt: `${DEFAULTS.name}: ${DEFAULTS.tagline}` }])),
    parts: Object.fromEntries(of('sections').map((e) => [e.id.replace(/^section-/, ''), { name: e.name, blurb: e.blurb, md: e.markdown, html: rewrite(e.rendered) }])),
    badges: Object.fromEntries(elements.filter((e) => e.kind === 'badge').map((e) => [e.id, { name: e.name, cat: e.category, md: e.markdown, img: e.preview, size: sizes[e.preview], ...(e.note ? { note: e.note } : {}) }])),
  };
  const order = defaultOrder([...Object.keys(data.parts), 'badges']);
  const on = new Set(DEFAULT_STATE.on);
  const out = assemble({ ...DEFAULT_STATE, order }, data);

  const partRow = (id) => {
    const p = id === 'badges' ? { name: 'Your badges', blurb: 'The badges you pick below, under one heading.' } : data.parts[id];
    return `<li class="part" data-id="${id}"><label class="part-pick"><input type="checkbox"${on.has(id) ? ' checked' : ''} aria-labelledby="pn-${id}" aria-describedby="pb-${id}"><span class="part-text"><span class="part-name" id="pn-${id}">${esc(p.name)}</span><span class="part-blurb" id="pb-${id}">${esc(p.blurb)}</span></span></label><span class="part-move"><button type="button" class="btn btn-sm btn-quiet" data-move="-1" aria-label="Move ${esc(p.name)} up">Up</button><button type="button" class="btn btn-sm btn-quiet" data-move="1" aria-label="Move ${esc(p.name)} down">Down</button></span></li>`;
  };
  const headerOpts = `<option value="">No header</option>${of('headers').map((e) => `<option value="${e.id}"${e.id === DEFAULT_STATE.header ? ' selected' : ''}>${esc(e.name)}</option>`).join('')}`;
  const dividerOpts = `<option value="">No divider</option>${of('dividers').map((e) => `<option value="${e.id}"${e.id === DEFAULT_STATE.divider ? ' selected' : ''}>${esc(e.name)}</option>`).join('')}`;
  const chosen = DEFAULT_STATE.badges.map((id) => `<li><span>${esc(data.badges[id].name)}</span><button type="button" class="chip-x" data-remove="${id}" aria-label="Remove ${esc(data.badges[id].name)}">×</button></li>`).join('');

  const html = template
    .replace('<!--HEADER-OPTIONS-->', () => headerOpts)
    .replace('<!--THEME-RADIOS-->', () => Object.keys(THEMES).map((th) => `<label class="chip"><input type="radio" name="theme" value="${th}"${th === DEFAULT_STATE.theme ? ' checked' : ''}>${swatch(th)}${th}</label>`).join('\n        '))
    .replace('<!--DIVIDER-OPTIONS-->', () => dividerOpts)
    .replace('<!--PARTS-->', () => order.map(partRow).join('\n'))
    .replace('<!--CHOSEN-->', () => chosen)
    .replace('<!--PREVIEW-->', () => out.html)
    .replace('<!--TODO-->', () => todoHtml(out.todo))
    .replace('<!--MARKDOWN-->', () => esc(out.markdown))
    .replace(/<!--PART-COUNT-->/g, String(Object.keys(data.parts).length))
    .replace(/<!--BADGE-COUNT-->/g, String(Object.keys(data.badges).length));
  return { html, json: JSON.stringify(data) };
}
