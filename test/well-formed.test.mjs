// wellFormed is what scripts/check.mjs relies on to catch escaping mistakes in our SVG, so it must fail
// on them, and pass what is legitimate. Run with `node --test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wellFormed } from '../scripts/well-formed.mjs';

test('rejects broken SVG', () => {
  for (const [svg, why] of [
    ['<svg><text>a < b</text></svg>', 'unescaped <'],
    ['<svg><text>a & b</text></svg>', 'unescaped &'],
    ['<svg><text>&AMP;</text></svg>', 'upper-case entity'],
    ['<svg><script>alert(1)</script></svg>', 'script'],
    ['<svg><foreignObject><div/></foreignObject></svg>', 'foreignObject'],
    ['<svg><rect onload="x()"/></svg>', 'event handler'],
    ['<svg><text x="1"">x</text></svg>', 'quote break'],
    ['<svg><g></svg>', 'unclosed tag'],
    ['<g></g>', 'no <svg> root'],
  ]) assert.notEqual(wellFormed(svg), null, why);
});

test('passes legitimate SVG', () => {
  for (const svg of [
    '<svg xmlns="http://www.w3.org/2000/svg"><text>a &lt; b &amp; c &#169; &#xA9;</text></svg>',
    '<svg><!-- a < b & c --><text>ok</text></svg>',
    '<svg><style><![CDATA[a < b]]></style></svg>',
    '<?xml version="1.0"?><svg><rect width="1" height="1"/></svg>',
    '<svg><text font-family="a, \'b\'">x &gt; y</text></svg>',
  ]) assert.equal(wellFormed(svg), null, svg);
});
