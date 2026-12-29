// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { summaryOf } from '@reaper-mcp/plugin-records';
import { CommandProvider } from '../command/index.js';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import { NewPlugins } from './NewPlugins.js';
import { PluginsView } from './PluginsView.js';
import { siteRecords } from './record-source.js';
import { useKnowledge } from './useKnowledge.js';

const RECORDS = [
  siteRecord('pro-eq', 'Pro EQ', { style: 'transparent', preference: 90 }),
  // 130 credited to amy and 2 to bob, so the drawer needs a second page to credit everyone
  ...Array.from({ length: 130 }, (_, i) => siteRecord(`amy-${i}`, `Amy ${i}`, { contributors: ['amy'], updatedAt: 5000 + i })),
  siteRecord('bob-1', 'Bob 1', { contributors: ['bob'], updatedAt: 2000 }),
  siteRecord('bob-2', 'Bob 2', { contributors: ['bob'], updatedAt: 9000 }),
];
const bridge = 'EXTSTATE\tMCPBridge\tused\t{"v":1,"fx":[]}\nEXTSTATE\tMCPBridge\tinstalled\t{"v":1,"supported":true,"fx":[{"n":"VST3: Pro EQ (Acme)","t":"VST3"},{"n":"VST3: Graillon 3 (Auburn Sounds)","t":"VST3"}]}';
const mine = { id: 'u1', key: 'user::plugins::auburn-sounds/graillon-3', tags: ['plugin-knowledge', 'layer::user', 'category::pitch', 'vendor::auburn-sounds', 'preference::70', 'style::character', 'fx::Graillon 3'], value: '# Graillon 3\n\n**Vendor:** Auburn Sounds\n\nPitch correction for vocals.' };

function Tab() {
  const feed = useKnowledge(true, 'lk_ro_mine', 'lk_rw_mine');
  return <PluginsView feed={feed} query="" now={10_000} />;
}
function News() {
  const [open, setOpen] = useState(false);
  return (
    <CommandProvider>
      <button onClick={() => setOpen(true)}>Open the list</button>
      <NewPlugins source={siteRecords} open={open} onOpenChange={setOpen} onTrack={() => undefined} />
    </CommandProvider>
  );
}

const HOUR = 60 * 60_000;
let tab: ReturnType<typeof page>;
let site: ReturnType<typeof fakeSite>;
let archived: boolean;
const row = (fx: string) => tab.el.querySelector(`[data-fx="${fx}"]`) as HTMLElement;
const open = (fx: string) => pass(() => row(fx).querySelector('button')?.click());
const drawer = () => tab.el.querySelector('aside') as HTMLElement;

describe('what reads the built-in records', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    archived = false;
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => stored.get(k) ?? null, setItem: (k: string, v: string) => stored.set(k, v), removeItem: (k: string) => stored.delete(k) });
    fakeScrolling();
    window.matchMedia ??= () => ({ matches: true }) as MediaQueryList;
    site = fakeSite(RECORDS, (url, init) => {
      if (url.startsWith('/_/')) return new Response(bridge);
      if (!url.startsWith(__LOREKIT_API__)) return undefined;
      if (init?.method === 'DELETE') archived = true;
      return new Response(JSON.stringify(init?.method ? {} : { entries: archived ? [] : [mine], hasMore: false }));
    });
    tab = page();
    history.replaceState(null, '', '/');
  });
  afterEach(() => {
    tab.close();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('loads a known plugin’s notes when it is opened, once', async () => {
    await tab.show(<Tab />);
    expect(site.requests).toEqual(['/index']);
    await open('VST3: Pro EQ (Acme)');
    expect(drawer().textContent).toContain('Notes of Pro EQ');
    expect(drawer().textContent).toContain('transparent');
    await open('VST3: Pro EQ (Acme)');
    await open('VST3: Pro EQ (Acme)');
    expect(drawer().textContent).toContain('Notes of Pro EQ');
    expect(site.requests).toHaveLength(2);
  });

  it('names a plugin that isn’t installed, opened by its link, as its record does', async () => {
    history.replaceState(null, '', `/?plugin=${encodeURIComponent('plugins::acme/bob-1')}`);
    await tab.show(<Tab />);
    await pass(undefined, 300);
    expect(site.requests).toEqual(['/index', '/record?key=plugins%3A%3Aacme%2Fbob-1']);
    expect(drawer().getAttribute('aria-label')).toBe('Plugin Bob 1');
    expect(drawer().querySelector('div span')?.textContent).toBe('Bob 1');
  });

  it('loads only the notes of the row the arrow keys stop at', async () => {
    const some = RECORDS.slice(1, 21);
    await tab.show(<PluginsView feed={{ installed: some.map((r) => ({ name: `JS: ${r.name}`, type: 'JS' })), records: some.map(summaryOf), library: siteRecords }} query="" now={10_000} />);
    await open('JS: Amy 0');
    expect(site.requests).toEqual(['/record?key=plugins%3A%3Aacme%2Famy-0']);
    for (let i = 0; i < 10; i++) await pass(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })), 30);
    expect(drawer().textContent).toContain('Loading the notes…');
    expect(site.requests).toHaveLength(1);
    await pass(undefined, 300);
    expect(site.requests).toHaveLength(2);
    const stopped = decodeURIComponent(site.requests[1]).replace('/record?key=', '');
    expect(drawer().textContent).toContain(stopped);
    expect(drawer().textContent).toContain('Notes of Amy');
  });

  it('says when the notes can’t be loaded, and loads them on Try again', async () => {
    await tab.show(<Tab />);
    site.fail();
    await open('VST3: Pro EQ (Acme)');
    expect(drawer().querySelector('[role="alert"]')?.textContent).toContain('The notes couldn’t be loaded.');
    expect(drawer().textContent).toContain('plugins::acme/pro-eq');
    await pass(() => tab.button('Try again').click());
    expect(drawer().textContent).toContain('Notes of Pro EQ');
  });

  it('thanks the contributors with one small request, and lists all they added once the drawer opens', async () => {
    await tab.show(<News />);
    expect(tab.el.querySelector('[role="status"]')?.textContent).toContain('132 new plugins are built in · thank you @amy and @bob');
    expect(site.requests).toHaveLength(1);
    expect(site.requests[0]).toContain('limit=1&');

    await pass(() => tab.button('See what’s new').click());
    expect([...drawer().querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['Added by @amy130', 'Added by @bob2']);
    expect(drawer().textContent).toContain('132 plugins the mixer now knows');
    expect(localStorage.getItem('mcp-bridge-plugins-seen')).toBe('9000');
    await pass(() => tab.button('Close').click());
    expect(tab.el.querySelector('[role="status"]')).toBeNull();
  });

  it('lists the plugin the banner announces, though the list was read before it was added', async () => {
    localStorage.setItem('mcp-bridge-plugins-seen', '9000');
    await tab.show(<News />);
    await pass(undefined, 3 * HOUR);
    await pass(() => tab.button('Open the list').click());
    await pass(() => tab.button('Close').click());
    const read = site.requests.length;
    await pass(() => tab.button('Open the list').click());
    await pass(() => tab.button('Close').click());
    expect(site.requests).toHaveLength(read);

    site = fakeSite([...RECORDS, siteRecord('cat-1', 'Cat 1', { contributors: ['cat'], updatedAt: 9500 })]);
    await pass(undefined, 3.5 * HOUR);
    await pass(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
    expect(tab.el.querySelector('[role="status"]')?.textContent).toContain('1 new plugin is built in · thank you @cat');

    await pass(() => tab.button('See what’s new').click());
    expect(drawer().textContent).toContain('Added by @cat');
    expect(drawer().textContent).toContain('Cat 1New');
    await pass(() => tab.button('Close').click());
    expect(tab.el.querySelector('[role="status"]')).toBeNull();
  });

  it('reads an old list again when the drawer is reopened, once per opening, until it holds what the banner announced', async () => {
    localStorage.setItem('mcp-bridge-plugins-seen', '9000');
    // The CDN has the new list for the news, but still an old answer for the credited list
    const old = site;
    const oldAnswer = globalThis.fetch;
    site = fakeSite([...RECORDS, siteRecord('cat-1', 'Cat 1', { contributors: ['cat'], updatedAt: 9500 })]);
    const newAnswer = globalThis.fetch;
    let behind = true;
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => (behind && !url.includes('updatedAfter') ? oldAnswer : newAnswer)(url, init));
    const banner = () => tab.el.querySelector('[role="status"]')?.textContent;

    await tab.show(<News />);
    await pass(() => tab.button('See what’s new').click());
    expect(drawer().textContent).toContain('Added by @amy');
    expect(drawer().textContent).not.toContain('Cat 1');
    expect(old.requests).toHaveLength(2); // the credited list is two pages
    // Not again while it stays open, nor when the viewer comes back to the window
    await pass(undefined, 10 * 60_000);
    await pass(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
    expect(old.requests).toHaveLength(2);

    await pass(() => tab.button('Close').click());
    expect(banner()).toContain('1 new plugin is built in · thank you @cat');
    await pass(() => tab.button('See what’s new').click());
    expect(old.requests).toHaveLength(4);
    await pass(() => tab.button('Close').click());

    behind = false;
    await pass(() => tab.button('See what’s new').click());
    expect(drawer().textContent).toContain('Cat 1New');
    await pass(() => tab.button('Close').click());
    expect(banner()).toBeUndefined();
    await pass(() => tab.button('Open the list').click());
    expect(drawer().textContent).toContain('Cat 1');
    // The news, the credited list's two pages, and the news since Cat 1
    expect(site.requests).toHaveLength(4);
    expect(old.requests).toHaveLength(4);
  });

  it('shows a record as built-in as soon as it is published, though the site doesn’t list it yet', async () => {
    await tab.show(<Tab />);
    const graillon = 'VST3: Graillon 3 (Auburn Sounds)';
    expect(row(graillon).textContent).toContain('0 notes');
    await open(graillon);
    await pass(() => tab.button('Publish to built-in').click());
    await pass(() => tab.button('Publish').click());
    expect(archived).toBe(true);
    expect(row(graillon).textContent).toContain('Built-in');
    expect(drawer().textContent).toContain('Pitch correction for vocals.');
    expect(site.requests).toEqual(['/index']);
  });
});
