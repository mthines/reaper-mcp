// @vitest-environment jsdom
// The flag-off check for `influence-styles`: the page as it ships, with no override, shows nothing of the Influences
// view and asks nobody for influences. CI runs this file on its own as `atelier/flag-off/influence-styles`
// (.github/workflows/flag-off.yml). The last test turns the flag on, so a harness that can't see the view fails too.
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent, waitFor, within } from 'storybook/test';
import { getFlagDefinition } from '@reaper-mcp/feature-flags';

// Once the default is on there is nothing to contain, so the ordinary suite skips the two "off" tests. The CI job
// sets FLAG_OFF_CHECK, so there they never skip: a skipped test would pass the check without proving anything.
const shipsOn = getFlagDefinition('influence-styles')?.defaultVariant === 'on' && !process.env.FLAG_OFF_CHECK;

beforeAll(() => {
  // jsdom has none of these
  Element.prototype.scrollIntoView ??= () => undefined;
  globalThis.CSS ??= { escape: (text: string) => text } as typeof CSS;
  window.matchMedia ??= (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList;
  globalThis.ResizeObserver ??= class {
    observe = () => undefined;
    unobserve = () => undefined;
    disconnect = () => undefined;
  };
});

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.innerHTML = '';
  localStorage.clear();
  vi.unstubAllGlobals();
});

/** A connected bridge, and every URL the page asks for (the bridge, the site, LoreKit) */
function fakeWorld(): string[] {
  const asked: string[] = [];
  const status = { v: 1, ts: Date.now(), startedAt: Date.now(), reaperVersion: '7.40', project: '', bridgeDir: '/x', commands: 0, errors: 0, deferMs: 1, recent: [], control: { token: 't', canRestart: false, canUpdate: false } };
  vi.stubGlobal('fetch', async (url: string) => {
    asked.push(String(url));
    if (!String(url).startsWith('/_/')) return new Response(JSON.stringify({ records: [], entries: [], hasMore: false }));
    return new Response(String(url).includes('MCPBridge/status') ? `EXTSTATE\tMCPBridge\tstatus\t${JSON.stringify(status)}\n` : '');
  });
  return asked;
}

/** The page loaded afresh at `url`, the way src/main.tsx mounts it, by someone who left it on the Influences view */
async function openPage(url: string, overrides: Record<string, string> = {}) {
  localStorage.setItem('mcp_bridge.usage_stats', '0');
  localStorage.setItem('mcp_bridge.lorekit_token', 'lk_ro_fake');
  localStorage.setItem('mcp-bridge-view', 'influences');
  localStorage.setItem('mcp_bridge.flag_overrides', JSON.stringify(overrides));
  window.history.replaceState(null, '', url);
  // Demo mode and the flag store are read when their modules load
  vi.resetModules();
  const [{ App }, { CommandProvider }] = await Promise.all([import('./App.js'), import('../features/command/index.js')]);
  const el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  root.render(
    <CommandProvider>
      <App />
    </CommandProvider>,
  );
  const page = within(el);
  // The first status poll draws the log
  const tabs = within(await page.findByRole('tablist', { name: 'View' }, { timeout: 5000 }));
  return { page, body: within(document.body), tabs };
}

const names = (elements: HTMLElement[]) => elements.map((e) => e.textContent ?? '');
const selected = (tabs: ReturnType<typeof within>) => tabs.getByRole('tab', { selected: true }).textContent;

/** The options of the palette for "influence": the view's commands and `Go to Influences` all carry the word */
async function paletteOptions(body: ReturnType<typeof within>) {
  await userEvent.keyboard('{Control>}k{/Control}');
  await userEvent.type(await body.findByRole('combobox', { name: 'Search commands' }), 'influence');
  return names(body.queryAllByRole('option'));
}

/** The options of the toolbar menu a narrow window shows instead of the tabs; the stylesheet hides it in this one */
async function menuOptions(page: ReturnType<typeof within>) {
  await userEvent.click(page.getByRole('button', { name: /^View, filters and actions/, hidden: true }));
  const list = page.getByRole('listbox', { name: 'View, filters and actions', hidden: true });
  return names(within(list).getAllByRole('option', { hidden: true }));
}

// The real page with a bridge behind it, and ?demo, which is also what the hosted site runs. Both link straight to
// an open influence, so a view that ignored the flag would have something to draw.
const PAGES = [
  ['the bridge page', '/mcp_bridge.html?view=influences&influence=marlo-vey%2Fdrums'],
  ['the demo', '/mcp_bridge.html?demo&view=influences&influence=marlo-vey%2Fdrums'],
];

// A whole page in jsdom is slow, more so while the other projects test alongside: the first test also pays the app's
// cold transform, and went past 30 s in CI's full test job
const TIMEOUT = { timeout: 90_000 };

describe.skipIf(shipsOn).each(PAGES)('influence-styles at its default, on %s', TIMEOUT, (_name, url) => {
  it('has no Influences view, menu entry, shortcut or palette command, and asks nobody for influences', async () => {
    const asked = fakeWorld();
    const { page, body, tabs } = await openPage(url);
    expect(names(tabs.getAllByRole('tab'))).not.toContain('Influences');
    expect(selected(tabs)).toBe('Calls');
    expect(page.queryByText('Nothing uses these on its own.')).toBeNull();
    expect(page.queryByRole('complementary', { name: /^Influence / })).toBeNull();

    const menu = await menuOptions(page);
    expect(menu).toContain('Tools');
    expect(menu).not.toContain('Influences');
    await userEvent.keyboard('{Escape}');

    await userEvent.keyboard('gt');
    expect(selected(tabs)).toBe('Tools'); // the shortcuts are bound
    await userEvent.keyboard('gi');
    expect(selected(tabs)).toBe('Tools');

    expect(await paletteOptions(body)).toEqual([]);
    expect(asked.filter((u) => u.includes('influences'))).toEqual([]);
  });
});

describe('influence-styles turned on', TIMEOUT, () => {
  it('shows all of them and asks the site and LoreKit, so the checks above can tell', async () => {
    const asked = fakeWorld();
    const { page, body, tabs } = await openPage('/mcp_bridge.html?view=influences', { 'influence-styles': 'on' });
    expect(selected(tabs)).toBe('Influences');
    expect(await menuOptions(page)).toContain('Influences');
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('gt');
    await userEvent.keyboard('gi');
    expect(selected(tabs)).toBe('Influences');
    expect(await paletteOptions(body)).not.toEqual([]);
    await waitFor(() => {
      expect(asked.some((u) => u.endsWith('/influences'))).toBe(true);
      expect(asked.some((u) => u.includes('user%3A%3Ainfluences'))).toBe(true);
    });
  });
});
