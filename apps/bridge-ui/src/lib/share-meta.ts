/**
 * What a link to the hosted site looks like when it is shared (Discord, Slack, iMessage, social): the title, the line
 * under it and a 1200x630 picture, one per kind of page. Crawlers read the HTML and never run the page, so the hosted
 * build writes one HTML file per kind with these tags in its head (`hostedShare()` in `vite.config.ts`).
 * The pictures are drawn by `scripts/og-images.mjs` and committed in `share/`.
 */
export type SharePage = 'bridge' | 'docs' | 'changelog';

export const SHARE: Record<SharePage, { title: string; description: string; image: string; path: string }> = {
  bridge: {
    title: 'reaper-mcp: your own AI assistant for REAPER',
    description: 'Try the live demo: every change an AI assistant makes in a REAPER session, with before and after, so you can trust it and undo it.',
    image: 'share/og-bridge.png',
    path: '/demo',
  },
  docs: {
    title: 'reaper-mcp documentation',
    description: 'An AI assistant inside REAPER that names, routes and gain-stages your tracks while you make music. Plain guides for musicians; you make every call.',
    image: 'share/og-docs.png',
    path: '/',
  },
  changelog: {
    title: 'reaper-mcp changelog',
    description: 'Short clips and pictures of every change, so you can see what a release does for your sessions before you update.',
    image: 'share/og-changelog.png',
    path: '/changelog',
  },
};

const escapeAttr = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** A guide's own share text: its title (with the site's name after it), its summary, and its address, which it names as canonical */
export function guideShare(guide: { slug: string; title: string; summary: string }): { title: string; description: string; path: string } {
  return { title: `${guide.title} · reaper-mcp docs`, description: guide.summary, path: `/docs/${guide.slug}` };
}

/**
 * The page's HTML with its title and share tags swapped in for `kind`. `origin` is the site's public address (images must be
 * absolute URLs). `own` replaces the kind's title and line, and its `path` is named as canonical (a guide has a copy of its own).
 */
export function withShareMeta(html: string, kind: SharePage, origin: string, own?: { title: string; description: string; path: string }): string {
  const s = { ...SHARE[kind], ...own };
  const image = `${origin}/${s.image}`;
  const tags = [
    ['name', 'description', s.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'reaper-mcp'],
    ['property', 'og:title', s.title],
    ['property', 'og:description', s.description],
    // og:url only for a page with a copy of its own (the demo, a guide): the docs home and releases share a copy, and a canonical / would send a guide's share to the index
    ...(kind === 'bridge' || own ? [['property', 'og:url', `${origin}${s.path}`]] : []),
    ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', s.title],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', s.title],
    ['name', 'twitter:description', s.description],
    ['name', 'twitter:image', image],
  ]
    .map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escapeAttr(value)}">`)
    .join('\n');
  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error(`share tags: no <title> in the page to put them after (${kind})`);
  // The build links the icon and manifest as ./mcp_bridge_* (REAPER serves the page from a folder); a guide at /docs/<slug> would look for them under /docs/
  const rooted = html.replace(/(href=")\.\/(mcp_bridge)/g, '$1/$2');
  return rooted.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(s.title)}</title>\n${tags}`);
}
