// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import type { KnowledgeFeed } from './plugins.js';
import { PluginsView } from './PluginsView.js';
import { siteRecords } from './record-source.js';

const pad = (n: number) => String(n).padStart(3, '0');
// In name order: Plug 000 … Plug 129. Three of them are installed, one the viewer has their own record of
const RECORDS = Array.from({ length: 130 }, (_, i) => siteRecord(`plug-${pad(i)}`, `Plug ${pad(i)}`));
const INSTALLED = ['Plug 003', 'Plug 060', 'Plug 129'];
const own = siteRecord('plug-070', 'Plug 070 (mine)', { key: 'user::plugins::acme/plug-070', layer: 'user' });

const feed = (more: Partial<KnowledgeFeed> = {}): KnowledgeFeed => ({
  installed: [...INSTALLED, 'Something Unknown'].map((n) => ({ name: `VST3: ${n} (Acme)`, type: 'VST3' })),
  records: RECORDS.map((r) => ({ ...r, preview: undefined })),
  library: siteRecords,
  ...more,
});

let tab: ReturnType<typeof page>;
let scrolling: ReturnType<typeof fakeScrolling>;
const show = (query = '', more?: Partial<KnowledgeFeed>) => tab.show(<PluginsView feed={feed(more)} query={query} now={2000} />);
const listed = () => [...tab.el.querySelectorAll('section[aria-label="Known, not installed here"] [data-fx]')].map((row) => row.getAttribute('data-fx'));

describe('the list of known plugins that are not installed', () => {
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

  it('asks for nothing until its end is near, then a page each time, until every record was listed once', async () => {
    const site = fakeSite(RECORDS);
    await show();
    expect(site.requests).toEqual([]);

    await scrolling.reachEnd();
    expect(site.requests).toEqual(['?limit=50']);
    expect(listed()).toHaveLength(49); // Plug 003 is installed

    await scrolling.reachEnd();
    expect(site.requests).toHaveLength(2);
    await scrolling.reachEnd();
    expect(site.requests).toHaveLength(3);

    const expected = RECORDS.filter((r) => !INSTALLED.includes(r.name)).map((r) => r.key);
    expect(listed()).toEqual(expected);
    await scrolling.reachEnd();
    expect(site.requests).toHaveLength(3);
  });

  it('finds records that were never loaded when the viewer searches, asking once typing pauses', async () => {
    const site = fakeSite(RECORDS);
    await show();
    await scrolling.reachEnd();
    expect(listed()).not.toContain('plugins::acme/plug-117');

    for (const typed of ['1', '11', '117']) await show(typed);
    expect(site.requests).toHaveLength(1);
    await pass(undefined, 300);
    await scrolling.reachEnd();
    expect(site.requests.filter((r) => r.includes('q='))).toEqual(['?q=117&limit=50']);
    expect(listed()).toEqual(['plugins::acme/plug-117']);
  });

  it('loads no page of the unfiltered list while a search is typed, however long that takes', async () => {
    const site = fakeSite(RECORDS);
    await show();
    // Typing empties the list until it pauses, which brings the end into view after every key
    for (const typed of ['1', '11', '117', '11', '1', '11', '117']) {
      await show(typed);
      await scrolling.reachEnd();
    }
    expect(site.requests).toEqual([]);

    await pass(undefined, 300);
    await scrolling.reachEnd();
    expect(site.requests).toEqual(['?q=117&limit=50']);
    expect(listed()).toEqual(['plugins::acme/plug-117']);
  });

  it('loads no further page when a search is taken back before it was asked for', async () => {
    const site = fakeSite(RECORDS);
    await show();
    await scrolling.reachEnd();
    await show('1');
    await scrolling.reachEnd();
    await show('');
    expect(site.requests).toEqual(['?limit=50']);
    expect(listed()).toHaveLength(49);
  });

  it('puts the viewer’s own record in place of the built-in one, and finds it by its own name', async () => {
    fakeSite(RECORDS);
    const mine = { records: [...feed().records, own] };
    await show('', mine);
    for (let i = 0; i < 3; i++) await scrolling.reachEnd();
    expect(listed()).toHaveLength(127);
    expect(listed()).toContain(own.key);
    expect(listed()).not.toContain('plugins::acme/plug-070');
    await show('mine', mine);
    await pass(undefined, 300);
    expect(listed()).toEqual([own.key]);
  });

  it('is left out of the views that are about installed plugins', async () => {
    fakeSite(RECORDS);
    await show();
    expect(tab.el.textContent).toContain('Known, not installed here');
    await tab.show(null);
    history.replaceState(null, '', '/?coverage=unknown');
    await show();
    expect(tab.el.textContent).not.toContain('Known, not installed here');
  });
});
