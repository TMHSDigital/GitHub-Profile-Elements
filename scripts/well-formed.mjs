// A small well-formedness test for the SVG this library writes, shared by scripts/check.mjs and the
// unit tests. Not a full XML parser: it catches the mistakes an unescaped value makes (broken tags, a
// stray < or &, an upper-cased entity) and markup that has no place in an image (scripts, event
// handlers, embedded HTML). Returns a short reason, or null when the SVG passes.
export function wellFormed(svg) {
  const body = svg.replace(/<!--[^]*?-->/g, '').replace(/<!\[CDATA\[[^]*?\]\]>/g, '').replace(/<\?[^]*?\?>/g, '');
  if (!/^\s*<svg[\s>]/.test(body)) return 'does not start with <svg>';
  if (/<(?![A-Za-z/!?])/.test(body)) return 'unescaped <';
  if (/<(script|foreignObject)\b/i.test(body)) return `contains <${body.match(/<(script|foreignObject)\b/i)[1]}>`;
  const stack = [];
  for (const m of body.matchAll(/<(\/?)([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>/g)) {
    const [, close, name, attrs, self] = m;
    if (/\son\w+\s*=/i.test(attrs)) return `event handler attribute on <${name}>`;
    if (self) continue;
    if (close) { if (stack.pop() !== name) return `unexpected </${name}>`; } else stack.push(name);
  }
  if (stack.length) return `unclosed <${stack.at(-1)}>`;
  // Entity names are case-sensitive: &AMP; is not &amp;.
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(body)) return 'unescaped &';
  return null;
}
