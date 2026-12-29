// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TrackEvent } from '../../lib/analytics.js';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import { PluginsView } from './PluginsView.js';
import { useKnowledge } from './useKnowledge.js';

const analytics = vi.hoisted(() => ({ track: vi.fn<(event: TrackEvent) => void>() }));
vi.mock('../../lib/analytics.js', () => analytics);

const bridge = 'EXTSTATE\tMCPBridge\tused\t{"v":1,"fx":[]}\nEXTSTATE\tMCPBridge\tinstalled\t{"v":1,"supported":true,"fx":[{"n":"VST3: Mine (Me)","t":"VST3"}]}';
const RECORDS = Array.from({ length: 60 }, (_, i) => siteRecord(`plug-${i}`, `Plug ${i}`));
const HALF_HOUR = 30 * 60_000;

function App({ query }: { query: string }) {
  return <PluginsView feed={useKnowledge(true, null)} query={query} now={2000} />;
}

let tab: ReturnType<typeof page>;
let scrolling: ReturnType<typeof fakeScrolling>;
let site: ReturnType<typeof fakeSite>;
const failures = () => analytics.track.mock.calls.map(([event]) => event).filter((event) => event.name === 'knowledge_load_failed');
const search = async (query: string) => {
  await tab.show(<App query={query} />);
  await pass(undefined, 400);
  await scrolling.reachEnd();
};
const alert = () => tab.el.querySelector('[role="alert"]')?.textContent;

describe('what the statistics hear of failing plugin records', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    analytics.track.mockClear();
    scrolling = fakeScrolling();
    site = fakeSite(RECORDS, (url) => (url.startsWith('/_/') ? new Response(bridge) : undefined));
    tab = page();
    history.replaceState(null, '', '/');
  });
  afterEach(() => {
    tab.close();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('is one event for a failing list while the index loads fine, and another once it worked and failed again', async () => {
    site.fail((path) => path.startsWith('?'));
    await search('');
    expect(alert()).toContain('couldn’t be loaded');
    expect(failures()).toEqual([{ name: 'knowledge_load_failed', layer: 'built-in', reason: 'http_5xx' }]);

    await pass(() => tab.button('Try again').click());
    expect(alert()).toBeUndefined();
    site.fail((path) => path.includes('cursor='));
    await scrolling.reachEnd();
    expect(alert()).toContain('couldn’t be loaded');
    expect(failures()).toHaveLength(2);
  });

  it('is one event when a viewer types on and some searches work', async () => {
    for (const [query, works] of [['p', false], ['pl', true], ['plu', false], ['plug', true], ['plug 1', false]] as const) {
      if (!works) site.fail((path) => path.startsWith('?'));
      await search(query);
      expect(Boolean(alert()), query).toBe(!works);
    }
    expect(failures()).toHaveLength(1);
  });

  it('is a second event when the index fails too, though the search that failed is never repeated', async () => {
    await search('');
    await pass(undefined, 6 * HALF_HOUR);
    site.fail((path) => path.startsWith('?q=p&'));
    await search('p');
    await search('plug');
    expect(failures()).toHaveLength(1);
    site.fail((path) => path === '/index');
    await pass(undefined, 6 * HALF_HOUR);
    expect(tab.el.textContent).toContain('Built-in records couldn’t be loaded');
    expect(failures()).toHaveLength(2);
  });

  it('is a new event once the search that failed first is long gone', async () => {
    site.fail((path) => path.startsWith('?q=p&'));
    await search('p');
    await search('plug');
    await pass(undefined, 13 * HALF_HOUR);
    site.fail((path) => path.startsWith('?q=p&'));
    await search('p');
    expect(failures()).toHaveLength(2);
  });

  it('is nothing for a request given up by typing on or leaving', async () => {
    const answer = globalThis.fetch;
    let givenUp = 0;
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) =>
      url.startsWith('/_/') || url.endsWith('/index')
        ? answer(url, init)
        : new Promise((_, reject) => init?.signal?.addEventListener('abort', () => (givenUp++, reject(init.signal?.reason)))),
    );
    await search('p');
    await search('pl');
    expect(givenUp).toBe(1);
    await tab.leave();
    expect(givenUp).toBe(2);
    expect(failures()).toEqual([]);
  });
});
