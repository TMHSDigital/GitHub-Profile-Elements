// Image snippets in Markdown and HTML: the one formatter behind the generated pages (scripts/build-lib.mjs),
// and in the gallery the badge copy buttons and the badge maker (site/app.js loads the copy site/snippet.js).
// Text is escaped for where it lands, so a quote, bracket or space in a name or link can't break the snippet.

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
