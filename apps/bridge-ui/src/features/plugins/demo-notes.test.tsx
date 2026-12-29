// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMO_KNOWLEDGE, withSiteNotes } from '../../demo/demo-plugins.js';
import { fakeScrolling, fakeSite, page, pass, siteRecord } from './fake-site.js';
import { PluginsView } from './PluginsView.js';

const RECORDS = [
  siteRecord('q', 'FabFilter Pro-Q 3', { key: 'plugins::fabfilter/pro-q-3', matches: ['Pro-Q 3', 'Pro-Q3 x64'], preview: 'The real notes of Pro-Q 3' }),
  siteRecord('cla', 'CLA-76', { key: 'plugins::waves/cla-76', matches: ['VST3: CLA-76 (Waves)'], preview: 'The real notes of CLA-76' }),
];
const HANDWRITTEN = 'Surgical and musical parametric EQ';

let tab: ReturnType<typeof page>;
let site: ReturnType<typeof fakeSite>;
const drawer = () => tab.el.querySelector('aside') as HTMLElement;
/** Opens the demo on one plugin, as its link does */
const open = async (key: string, feed = withSiteNotes(DEMO_KNOWLEDGE)) => {
  history.replaceState(null, '', `/?demo&plugin=${encodeURIComponent(key)}`);
  await tab.show(<PluginsView feed={feed} query="" now={10_000} />);
  await pass(undefined, 300);
};

describe('the demo’s plugin notes', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => stored.get(k) ?? null, setItem: (k: string, v: string) => stored.set(k, v), removeItem: (k: string) => stored.delete(k) });
    fakeScrolling();
    window.matchMedia ??= () => ({ matches: true }) as MediaQueryList;
    site = fakeSite(RECORDS);
    tab = page();
  });
  afterEach(() => {
    tab.close();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('shows a credited plugin’s real notes and FX names, asking the site for that one record', async () => {
    await open('plugins::waves/cla-76');
    expect(drawer().textContent).toContain('The real notes of CLA-76');
    expect(drawer().textContent).toContain('VST3: CLA-76 (Waves)');
    expect(site.requests).toEqual(['/record?key=plugins%3A%3Awaves%2Fcla-76']);
  });

  it('leaves the arrow keys to the notes while they have focus, and steps through the list otherwise', async () => {
    await open('plugins::fabfilter/pro-q-3');
    const title = drawer().getAttribute('aria-label');
    const press = (from: Element) => pass(() => from.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })), 300);
    const notes = drawer().querySelector<HTMLElement>('[aria-label="Notes"]');
    expect(notes?.tabIndex).toBe(0);
    await press(notes as HTMLElement);
    expect(drawer().getAttribute('aria-label')).toBe(title);
    await press(document.body);
    expect(drawer().getAttribute('aria-label')).not.toBe(title);
  });

  it('shows the real notes of a sample plugin, not the handwritten line', async () => {
    await open('plugins::fabfilter/pro-q-3');
    expect(drawer().textContent).toContain('The real notes of Pro-Q 3');
    expect(drawer().textContent).not.toContain(HANDWRITTEN);
  });

  it('keeps the handwritten line of a sample plugin when the site can’t answer', async () => {
    site.fail();
    await open('plugins::fabfilter/pro-q-3');
    expect(drawer().textContent).toContain(HANDWRITTEN);
    expect(drawer().querySelector('[role="alert"]')).toBeNull();
  });

  it('says so when a credited plugin’s notes can’t be loaded, and loads them on Try again', async () => {
    site.fail();
    await open('plugins::waves/cla-76');
    expect(drawer().querySelector('[role="alert"]')?.textContent).toContain('The notes couldn’t be loaded.');
    expect(drawer().textContent).toContain('Matches FX—');
    await pass(() => tab.button('Try again').click());
    expect(drawer().textContent).toContain('The real notes of CLA-76');
    expect(site.requests).toHaveLength(2);
  });

  it('never asks the site for the made-up learned plugins', async () => {
    await open('user::plugins::auburn-sounds/graillon-3');
    expect(drawer().textContent).toContain('correction amount 0.35');
    expect(site.requests).toEqual([]);
  });

  it('asks the site for nothing in the stories’ feed', async () => {
    await open('plugins::fabfilter/pro-q-3', DEMO_KNOWLEDGE);
    expect(drawer().textContent).toContain(HANDWRITTEN);
    expect(site.requests).toEqual([]);
  });
});
