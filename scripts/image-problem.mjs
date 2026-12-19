// Tells a working image response from an error, for scripts/check.mjs (which reports broken images)
// and scripts/build.mjs (which only records the size of images that work).

// Messages shields.io draws instead of a value when a badge cannot be made.
export const SHIELDS_ERRORS = /^(invalid|not found|repo not found|inaccessible|no releases or repo not found|resource not found|unable to select next github token from pool|custom badge not found|domain is blocked|bad request|unknown error|unparseable json response|no tags found|no status|workflow not found|branch not found)$/i;
// Text the stats-card services draw in an error card.
export const CARD_ERRORS = /(Something went wrong|Could not fetch|Could not find|Could not resolve|Maximum retries exceeded|User not found|Repo not found|Missing params|Bad credentials|An unexpected error|Please add an? (username|user))/i;

// What is wrong with an image response, or null when it is a working image.
// `type` is the content-type header, `body` the response text.
export function imageProblem(url, status, type, body) {
  if (status !== 200) return `HTTP ${status}`;
  if (!type.startsWith('image/')) return `content-type ${type || 'missing'}`;
  const host = new URL(url).hostname;
  if (host === 'img.shields.io') {
    const title = (body.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const message = title.includes(': ') ? title.split(': ').slice(1).join(': ') : title;
    if (SHIELDS_ERRORS.test(message.trim())) return `badge says "${title}"`;
    if (new URL(url).searchParams.get('logo') && !body.includes('<image')) return 'logo missing (unknown Simple Icons slug?)';
  } else if (type.includes('svg')) {
    const text = [...body.matchAll(/>([^<]{3,})</g)].map((m) => m[1]).join(' ');
    const hit = text.match(CARD_ERRORS);
    if (hit) return `image renders an error: "${text.slice(Math.max(0, hit.index - 20), hit.index + 80).trim()}"`;
  }
  return null;
}
