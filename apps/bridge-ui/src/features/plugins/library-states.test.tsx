// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import { PluginsView } from './PluginsView.js';
import { siteRecords } from './record-source.js';

const RECORDS = Array.from({ length: 120 }, (_, i) => siteRecord(`plug-${i}`, `Plug ${String(i).padStart(3, '0')}`));
let tab: ReturnType<typeof page>;
let scrolling: ReturnType<typeof fakeScrolling>;
const show = (query = '', installed: string[] = []) =>
  tab.show(<PluginsView feed={{ installed: installed.map((name) => ({ name, type: 'JS' })), records: [], library: siteRecords }} query={query} now={2000} />);
const section = () => tab.el.querySelector('section[aria-label="Known, not installed here"]') as HTMLElement;
const rows = () => section().querySelectorAll('[data-fx]').length;

describe('the list’s states', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    scrolling = fakeScrolling();
    tab = page();
    history.replaceState(null, '', '/');
  });
  afterEach(() => {
    tab.close();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('says it is loading until the answer is there', async () => {
    fakeSite(RECORDS);
    const answer = globalThis.fetch;
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    vi.stubGlobal('fetch', async (...args: Parameters<typeof fetch>) => (await held, answer(...args)));
    await show();
    await scrolling.reachEnd();
    expect(section().getAttribute('aria-busy')).toBe('true');
    expect(section().querySelector('[role="status"]')?.textContent).toBe('Loading plugins…');
    await pass(release);
    expect(section().getAttribute('aria-busy')).toBe('false');
    expect(section().querySelector('[role="status"]')?.textContent).toBe('');
    expect(rows()).toBe(50);
  });

  it('says so when nothing matches, and when every known plugin is installed', async () => {
    fakeSite(RECORDS);
    await show('nothing like it');
    await scrolling.reachEnd();
    expect(section().textContent).toContain('No other known plugin matches “nothing like it”.');
    tab.close();

    tab = page();
    fakeSite(RECORDS.slice(0, 1));
    await show('', ['JS: Plug 000']);
    await scrolling.reachEnd();
    expect(section().textContent).toContain('Every plugin the mixer knows is installed here.');
  });

  it('offers Try again when the first page fails, and loads it once', async () => {
    const site = fakeSite(RECORDS);
    site.fail();
    await show('plug');
    await scrolling.reachEnd();
    expect(section().querySelector('[role="alert"]')?.textContent).toContain('The plugin list couldn’t be loaded.');
    // It does not ask again by itself
    await pass(undefined, 60_000);
    expect(site.requests).toHaveLength(1);
    await pass(() => {
      tab.button('Try again').click();
      tab.button('Try again').click();
    });
    expect(site.requests).toEqual(['?q=plug&limit=50', '?q=plug&limit=50']);
    expect(section().querySelector('[role="alert"]')).toBeNull();
    expect(rows()).toBe(50);
  });

  it('does not ask for a failed list again when the viewer scrolls away and back, or reopens the tab', async () => {
    const site = fakeSite(RECORDS);
    site.fail();
    await show('plug');
    await scrolling.reachEnd();
    for (let i = 0; i < 5; i++) {
      await scrolling.leaveEnd();
      await scrolling.reachEnd();
    }
    await tab.leave();
    await show('plug');
    await scrolling.reachEnd();
    expect(site.requests).toHaveLength(1);
    expect(section().querySelector('[role="alert"]')?.textContent).toContain('The plugin list couldn’t be loaded.');
  });

  it('keeps the rows and the search when a later page fails, and Try again loads only that page', async () => {
    const site = fakeSite(RECORDS);
    await show('plug');
    await scrolling.reachEnd();
    site.fail((path) => path.includes('cursor='));
    await scrolling.reachEnd();
    expect(rows()).toBe(50);
    expect(section().querySelector('[role="alert"]')?.textContent).toContain('The next plugins couldn’t be loaded.');
    await pass(() => tab.button('Try again').click());
    expect(rows()).toBe(100);
    expect(site.requests).toHaveLength(3);
    expect(site.requests[2]).toBe(site.requests[1]);
    expect(site.requests[2]).toContain('q=plug');
  });
});
