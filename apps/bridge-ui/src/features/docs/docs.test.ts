import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { searchEntries } from '../command/search.js';
import { guideCommands } from './GuideCommands.js';
import { parseIndex } from './useDocs.js';
import { embedUrl, groupGuides, hasLevels, isRecipe, neighbours, pageHeadings, parseGuide, renderLlmsFull, renderLlmsTxt, sortGuides, type Guide } from './docs.js';

const file = (extra = '', body = '## Hello\n\nText.') =>
  `---\ntitle: Install\nsummary: Get it running.\nsection: start\norder: 3\n${extra}---\n\n${body}\n`;

describe('parseGuide', () => {
  it('reads a guide with its video and poster', () => {
    const g = parseGuide('install', file('youtube: dQw4w9WgXcQ\nposter: media/install.webp\nduration: 3 min\n'));
    expect(g).toMatchObject({ slug: 'install', title: 'Install', section: 'start', order: 3, youtube: 'dQw4w9WgXcQ', poster: 'media/install.webp', duration: '3 min' });
    expect(g.body.startsWith('## Hello')).toBe(true);
  });

  it('refuses what would break the site, naming the guide', () => {
    expect(() => parseGuide('install', 'no frontmatter')).toThrow(/guide "install": missing frontmatter/);
    expect(() => parseGuide('Install', file())).toThrow(/file name/);
    expect(() => parseGuide('install', file().replace('section: start', 'section: nope'))).toThrow(/section must be one of/);
    expect(() => parseGuide('install', file().replace('order: 3', 'order: x'))).toThrow(/order/);
    expect(() => parseGuide('install', file('youtube: https://youtu.be/abc\n'))).toThrow(/video id, not a URL/);
    expect(() => parseGuide('install', file('poster: https://x.test/a.png\n'))).toThrow(/under media/);
    expect(() => parseGuide('install', file('', ''))).toThrow(/empty/);
  });

  it('plays one part of a longer video from its start and end times', () => {
    const g = parseGuide('install', file('youtube: dQw4w9WgXcQ\nstart: 2:59\nend: 4:08\n'));
    expect(g).toMatchObject({ start: 179, end: 248 });
    expect(embedUrl(g.youtube!, g)).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&start=179&end=248');
    expect(embedUrl('dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0');
  });

  it('keeps a part of a video through the published index, and drops times that are not whole seconds', () => {
    const row = { slug: 'install', title: 'Install', summary: 'Get it running.', section: 'start', order: 3, youtube: 'dQw4w9WgXcQ' };
    expect(parseIndex([{ ...row, start: 179, end: 248 }])[0]).toMatchObject({ start: 179, end: 248 });
    expect(parseIndex([{ ...row, start: '2:59', end: 1.5 }])[0]).toMatchObject({ start: undefined, end: undefined });
  });

  it('refuses a start or end that is not a time in its video', () => {
    expect(() => parseGuide('install', file('youtube: dQw4w9WgXcQ\nstart: 2m59\n'))).toThrow(/start is a time in the video/);
    expect(() => parseGuide('install', file('youtube: dQw4w9WgXcQ\nend: 1:75\n'))).toThrow(/end is a time in the video/);
    expect(() => parseGuide('install', file('start: 0:30\n'))).toThrow(/need a youtube video/);
    expect(() => parseGuide('install', file('youtube: dQw4w9WgXcQ\nstart: 4:08\nend: 2:59\n'))).toThrow(/end must come after start/);
  });
});

const g = (slug: string, section: Guide['section'], order: number): Guide => ({ slug, title: slug, summary: `About ${slug}.`, section, order, body: 'x' });

describe('reading order', () => {
  const guides = [g('c', 'mix', 1), g('b', 'start', 2), g('a', 'start', 1), g('d', 'know', 1)];

  it('lists sections in their fixed order and guides by order within them', () => {
    expect(sortGuides(guides).map((x) => x.slug)).toEqual(['a', 'b', 'c', 'd']);
    expect(groupGuides(guides).map((s) => [s.title, s.guides.map((x) => x.slug)])).toEqual([
      ['Getting started', ['a', 'b']],
      ['Mix it', ['c']],
      ['Reference', ['d']],
    ]);
  });

  it('knows the guide before and after, across sections, and nothing for an unknown slug', () => {
    expect(neighbours(guides, 'b')).toMatchObject({ previous: { slug: 'a' }, next: { slug: 'c' } });
    expect(neighbours(guides, 'a').previous).toBeUndefined();
    expect(neighbours(guides, 'd').next).toBeUndefined();
    expect(neighbours(guides, 'nope')).toEqual({});
  });
});

describe('reading levels', () => {
  const body = '## Always\n\n::: simple\n\n## Easy\n\n:::\n\n::: specifics\n\n## Deep\n\n:::\n\n## Also always\n';
  it('lists only the headings of the chosen level, plus the shared ones', () => {
    expect(pageHeadings(body, 'simple').map((h) => h.text)).toEqual(['Always', 'Easy', 'Also always']);
    expect(pageHeadings(body, 'specifics').map((h) => h.text)).toEqual(['Always', 'Deep', 'Also always']);
  });
  it('lists every heading when no level is chosen, and knows which guides have levels', () => {
    expect(pageHeadings(body)).toHaveLength(4);
    expect(hasLevels(body)).toBe(true);
    expect(hasLevels('## Plain guide\n')).toBe(false);
  });
});

describe('pageHeadings', () => {
  it('lists ## headings with anchors and ignores the ones inside code', () => {
    const body = '## Say this\n\ntext\n\n```md\n## not a heading\n```\n\n## What `happens` next\n\n### Small one';
    expect(pageHeadings(body)).toEqual([
      { id: 'say-this', text: 'Say this' },
      { id: 'what-happens-next', text: 'What happens next' },
    ]);
  });
});

describe('llms.txt', () => {
  const guides = [g('install', 'start', 1), g('critique', 'mix', 1)];

  it('lists every guide under its section with a link to the raw Markdown', () => {
    const out = renderLlmsTxt(guides, 'https://example.test');
    expect(out).toContain('## Getting started');
    expect(out).toContain('- [install](https://example.test/docs/install.md): About install.');
    expect(out).toContain('- [critique](https://example.test/docs/critique.md): About critique.');
    expect(out.indexOf('Getting started')).toBeLessThan(out.indexOf('Mix it'));
  });

  it('puts every guide in the full file, in reading order', () => {
    const out = renderLlmsFull([g('critique', 'mix', 1), g('install', 'start', 1)]);
    expect(out.indexOf('# install')).toBeLessThan(out.indexOf('# critique'));
  });

  it('makes a guide\'s relative links absolute, since the file sits at the site root', () => {
    const out = renderLlmsFull([{ ...g('install', 'start', 1), body: 'See [the fixes](faq.md#something) and ![mixer](media/mixer.webp), or [Discord](https://discord.gg/x).' }], 'https://example.test');
    expect(out).toContain('[the fixes](https://example.test/docs/faq.md#something)');
    expect(out).toContain('![mixer](https://example.test/docs/media/mixer.webp)');
    expect(out).toContain('[Discord](https://discord.gg/x)');
  });
});

// The real guides in docs/guides: the checks that keep the site from shipping a broken page
describe('the guides in docs/guides', () => {
  const dir = join(__dirname, '../../../../../docs/guides');
  const guides = readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md' && f !== 'CLAUDE.md')
    .map((f) => parseGuide(f.replace(/\.md$/, ''), readFileSync(join(dir, f), 'utf-8')));
  const slugs = new Set(guides.map((x) => x.slug));

  it('has a unique position in every section', () => {
    const seen = new Set<string>();
    for (const x of guides) {
      const at = `${x.section}:${x.order}`;
      expect(seen.has(at), `two guides at ${at}`).toBe(false);
      seen.add(at);
    }
  });

  it('only links to guides and images that exist', () => {
    for (const x of guides) {
      for (const m of x.body.matchAll(/(?<!!)\[[^\]]+\]\(([a-z0-9-]+)\.md(#[\w-]+)?\)/g)) {
        expect(slugs.has(m[1]), `${x.slug} links to missing guide ${m[1]}`).toBe(true);
        // An anchor must be one of that page's headings, or the link lands at the top and nobody notices
        if (m[2]) expect(pageHeadings(guides.find((g) => g.slug === m[1])?.body ?? '').map((h) => h.id), `${x.slug} links to a missing heading ${m[1]}${m[2]}`).toContain(m[2].slice(1));
      }
      for (const m of x.body.matchAll(/!\[[^\]]*\]\((media\/[^)\s]+)\)/g)) expect(existsSync(join(dir, m[1])), `${x.slug} uses missing image ${m[1]}`).toBe(true);
      if (x.poster) expect(existsSync(join(dir, x.poster)), `${x.slug} has a missing poster`).toBe(true);
    }
  });

  it('gives every recipe a prompt to copy and a line on what stays the user\'s call', () => {
    for (const x of guides.filter((g) => isRecipe(g.section))) {
      expect(x.body, `${x.slug} needs "> say:"`).toMatch(/^> say: .+/m);
      expect(x.body, `${x.slug} needs "> your-call:"`).toMatch(/^> your-call: .+/m);
    }
  });

  it('serves every guide from its own share copy, so a link to it unfurls with its own title', () => {
    const rewrites: Array<{ source: string; destination: string }> = JSON.parse(readFileSync(join(__dirname, '../../../../../vercel.json'), 'utf8')).rewrites;
    for (const x of guides) {
      expect(rewrites, `vercel.json needs { "source": "/docs/${x.slug}", "destination": "/mcp_bridge_docs_${x.slug}.html?page=docs" } before the /docs/:slug rule`).toContainEqual({
        source: `/docs/${x.slug}`,
        destination: `/mcp_bridge_docs_${x.slug}.html?page=docs`,
      });
    }
  });

  it('keeps emoji out of the pages and every guide short enough to read', () => {
    for (const x of guides) {
      expect(x.body, `${x.slug} has an emoji`).not.toMatch(/\p{Extended_Pictographic}/u);
      // A reader sees one reading level at a time, so each level is counted on its own
      for (const level of ['simple', 'specifics']) {
        const other = level === 'simple' ? 'specifics' : 'simple';
        const seen = x.body.replace(new RegExp(`^:::\\s*${other}\\s*$[\\s\\S]*?^:::\\s*$`, 'gim'), '');
        expect(seen.split(/\s+/).length, `${x.slug} (${level}) is long`).toBeLessThan(900);
      }
    }
  });

  it('finds "What it can do" when someone searches for tools, features or actions', () => {
    const entries = guideCommands(guides, () => undefined).map((command) => ({ command }));
    for (const query of ['tools', 'features', 'actions', 'capabilities', 'macros', 'what can it do']) {
      const found = searchEntries(entries, query).map((e) => e.command.id);
      expect(found, `"${query}" should find the guide`).toContain('guide-what-it-can-do');
    }
  });
});
