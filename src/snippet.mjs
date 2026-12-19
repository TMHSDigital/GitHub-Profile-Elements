// Small helpers shared by the build and the browser: HTML escaping, badge labels, the badge maker's URL,
// and image snippets in Markdown and HTML, the one formatter behind the generated pages
// (scripts/build-lib.mjs), the gallery's copy buttons and its badge maker. The browser loads the copy
// site/snippet.js (scripts/build.mjs makes it, as it does svg.js and assemble-lib.js).
// Text is escaped for where it lands, so a quote, bracket or space in a name or link can't break the snippet.

// HTML text and attribute values.
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A label or message in a shields.io badge path, where - and _ are separators.
export const shieldsLabel = (s) => encodeURIComponent(String(s).replace(/-/g, '--').replace(/_/g, '__'));

// HTML attribute text. Quotes and angle brackets always; & only where it would start a character
// reference, so URLs keep the plain & that GitHub shows.
export const attr = (s) => String(s).replace(/&(?=#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Markdown alt text: brackets, angle brackets and backslashes escaped.
export const mdAlt = (s) => String(s).replace(/[\\[\]<>]/g, '\\$&');

// A Markdown link target with spaces, parentheses or angle brackets goes inside <...>.
export const mdLink = (s) => (/[\s()<>]/.test(s) ? `<${String(s).replace(/[<>]/g, encodeURIComponent)}>` : String(s));

// ![alt](url), or [![alt](url)](link) when there is a link.
export function mdImg(alt, url, link) {
  const img = `![${mdAlt(alt)}](${mdLink(url)})`;
  return link ? `[${img}](${mdLink(link)})` : img;
}

// <img src alt>, wrapped in <a href> when there is a link. extra is more attributes, already escaped.
export function htmlImg(alt, url, link, extra = '') {
  const img = `<img src="${attr(url)}" alt="${attr(alt)}"${extra}>`;
  return link ? `<a href="${attr(link)}">${img}</a>` : img;
}

// The badge maker: what it starts with, and the shields.io URL and alt text for what is in its form.
export const MAKER_DEFAULTS = { label: 'currently', message: 'shipping v2', color: '2F5BEA', logo: 'githubactions', logoColor: 'white', style: 'for-the-badge' };
export function makerUrl({ label = '', message = '', color = '', logo = '', logoColor = '', style }) {
  const hex = encodeURIComponent(String(color).trim().replace('#', '')) || '555555';
  const path = String(label).trim() ? `${shieldsLabel(label)}-${shieldsLabel(message || ' ')}-${hex}` : `${shieldsLabel(message || ' ')}-${hex}`;
  const q = new URLSearchParams({ style });
  if (String(logo).trim()) { q.set('logo', String(logo).trim().toLowerCase()); q.set('logoColor', String(logoColor).trim() || 'white'); }
  return `https://img.shields.io/badge/${path}?${q}`;
}
export const makerAlt = ({ label = '', message = '' }) => [String(label).trim(), String(message).trim()].filter(Boolean).join(': ') || 'badge';
