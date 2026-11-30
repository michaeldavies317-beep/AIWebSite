// Runs in front of every page. It makes the launch "switches" automatic, so the same code
// can sit on both the dev site and the live site:
//
// - Search engines: the live site (easystartai.co.uk) can be listed by Google. Every other
//   address (dev, admin, *.pages.dev) gets a "noindex" header and a robots.txt that says
//   "keep out". robots.txt is written here, not from the robots.txt file.
// - The yellow "Development site" bar only shows on the dev addresses.
// - Stripe: on the live site, test payment links are swapped for the live ones listed in
//   functions/_launch/links.js (or a safe fallback if a live link isn't pasted in yet).
import { isLiveHost, usesLiveLinks, swapTestLinks } from './_launch/links.js';

const LIVE_ROBOTS = `User-agent: *
Disallow: /members/
Disallow: /admin/
Disallow: /welcome/
Disallow: /api/
Sitemap: https://easystartai.co.uk/sitemap.xml
`;
const DEV_ROBOTS = `# Not the live site: keep search engines out.
User-agent: *
Disallow: /
`;
const DEV_ONLY = /<!--DEV-ONLY-->[\s\S]*?<!--\/DEV-ONLY-->/g;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname;
  const live = isLiveHost(host);

  if (url.pathname === '/robots.txt') {
    return new Response(live ? LIVE_ROBOTS : DEV_ROBOTS, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    });
  }

  const res = await context.next();
  const type = res.headers.get('content-type') || '';
  const isText = /text\/html|application\/json|javascript/.test(type);
  const rewrite = usesLiveLinks(host) && res.status === 200 && isText && context.request.method === 'GET';

  if (!rewrite) {
    if (live) return res;
    const out = new Response(res.body, res);
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return out;
  }

  let body = await res.text();
  body = swapTestLinks(body);
  if (type.includes('text/html')) body = body.replace(DEV_ONLY, '');
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  headers.delete('etag');
  if (!live) headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(body, { status: res.status, statusText: res.statusText, headers });
}
