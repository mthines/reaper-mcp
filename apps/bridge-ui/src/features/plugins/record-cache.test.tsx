// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import { PluginsView } from './PluginsView.js';
import { useKnowledge } from './useKnowledge.js';

const HOUR = 60 * 60_000;
const RECORDS = Array.from({ length: 60 }, (_, i) => siteRecord(`plug-${i}`, `Plug ${String(i).padStart(2, '0')}`));
// One known, one the mixer has never heard of: neither name may leave the page
const INSTALLED = ['VST3: Plug 07 (Acme)', 'VST3: Secret Prototype (Me)'];
const bridge = [`EXTSTATE\tMCPBridge\tused\t{"v":1,"fx":[]}`, `EXTSTATE\tMCPBridge\tinstalled\t${JSON.stringify({ v: 1, supported: true, fx: INSTALLED.map((n) => ({ n, t: 'VST3' })) })}`].join('\n');

function App({ tab }: { tab: 'plugins' | 'calls' }) {
  const feed = useKnowledge(true, null);
  return tab === 'plugins' && feed ? <PluginsView feed={feed} query="" now={2000} /> : <p>{feed?.problem ?? 'calls'}</p>;
}

let tab: ReturnType<typeof page>;
let scrolling: ReturnType<typeof fakeScrolling>;
let stored: Map<string, string>;
let site: ReturnType<typeof fakeSite>;
let hidden: boolean;
const setHidden = (value: boolean) =>
  pass(() => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  });

describe('the page’s copy of the built-in records', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stored = new Map();
    hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => (hidden ? 'hidden' : 'visible'));
    vi.stubGlobal('localStorage', { getItem: (k: string) => stored.get(k) ?? null, setItem: (k: string, v: string) => stored.set(k, v), removeItem: (k: string) => stored.delete(k) });
    scrolling = fakeScrolling();
    site = fakeSite(RECORDS, (url) => (url.startsWith('/_/') ? new Response(bridge) : undefined));
    tab = page();
    history.replaceState(null, '', '/');
  });
  afterEach(() => {
    tab.close();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('matches the installed plugins here, stores no record, and deletes the copy an older version left', async () => {
    stored.set('mcp_bridge.builtin_records', JSON.stringify({ records: ['old'] }));
    stored.set('mcp_bridge.plugins_grouped', '0');
    await tab.show(<App tab="plugins" />);
    await scrolling.reachEnd();
    await scrolling.reachEnd();
    expect(tab.el.textContent).toContain('knows 1 of your 2 installed plugins');
    await pass(() => (tab.el.querySelector('[data-fx="VST3: Plug 07 (Acme)"] button') as HTMLElement).click());
    expect(tab.el.textContent).toContain('Notes of Plug 07');

    expect([...stored.keys()]).toEqual(['mcp_bridge.plugins_grouped']);
    expect(site.requests).toHaveLength(4); // the index, two pages, one record
    for (const request of site.requests) expect(decodeURIComponent(request)).not.toMatch(/Plug 07|Secret|Prototype/i);
  });

  it('asks nothing when the tab is opened again within the cache time', async () => {
    await tab.show(<App tab="plugins" />);
    await scrolling.reachEnd();
    expect(site.requests).toHaveLength(2);
    await tab.show(<App tab="calls" />);
    await pass(undefined, 2 * HOUR);
    await tab.show(<App tab="plugins" />);
    expect(tab.el.querySelectorAll('section[aria-label="Known, not installed here"] [data-fx]')).toHaveLength(49);
    expect(site.requests).toHaveLength(2);
  });

  it('reads the index again every six hours, and only while the page is visible', async () => {
    await tab.show(<App tab="calls" />);
    await pass(undefined, 5 * HOUR);
    expect(site.requests).toEqual(['/index']);
    await pass(undefined, 2 * HOUR);
    expect(site.requests).toHaveLength(2);
    await setHidden(true);
    await pass(undefined, 20 * HOUR);
    expect(site.requests).toHaveLength(2);
    await setHidden(false);
    expect(site.requests).toHaveLength(3);
  });

  it('waits half an hour after a failure, however often the viewer comes back', async () => {
    site.fail();
    await tab.show(<App tab="calls" />);
    expect(tab.el.textContent).toContain('Built-in records couldn’t be loaded: the plugin list answered 503.');
    for (let i = 0; i < 5; i++) {
      await setHidden(true);
      await setHidden(false);
    }
    await pass(undefined, 29 * 60_000);
    expect(site.requests).toHaveLength(1);
    await pass(undefined, 2 * 60_000);
    expect(site.requests).toHaveLength(2);
    expect(tab.el.textContent).toBe('calls');
  });
});
