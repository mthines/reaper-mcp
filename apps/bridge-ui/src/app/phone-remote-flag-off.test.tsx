// @vitest-environment jsdom
// The flag-off check for `phone-remote`: the page as it ships, with no override, offers no Phone remote and never asks
// the bridge to start it. CI runs this file on its own as `atelier/flag-off/phone-remote` (.github/workflows/flag-off.yml).
// The later tests show the switch, so a harness that can't see it fails too.
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent, waitFor, within } from 'storybook/test';
import { getFlagDefinition } from '@reaper-mcp/feature-flags';

// Once the default is on there is nothing to contain; the CI job sets FLAG_OFF_CHECK, so there it never skips
const shipsOn = getFlagDefinition('phone-remote')?.defaultVariant === 'on' && !process.env.FLAG_OFF_CHECK;
const TIMEOUT = { timeout: 90_000 };
const nothing = () => undefined;

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.innerHTML = '';
  localStorage.clear();
  vi.unstubAllGlobals();
});

/** Settings opened afresh on a bridge that can start the phone's server; answers what the page asked the bridge for */
async function openSettings({ on, overrides = {} }: { on: boolean; overrides?: Record<string, string> }) {
  Element.prototype.scrollIntoView ??= nothing;
  window.matchMedia ??= (query: string) => ({ matches: false, media: query, addEventListener: nothing, removeEventListener: nothing }) as unknown as MediaQueryList;
  globalThis.ResizeObserver ??= class {
    observe = nothing;
    unobserve = nothing;
    disconnect = nothing;
  };
  const requests: string[] = [];
  const status = {
    v: 1, ts: Date.now(), startedAt: Date.now(), reaperVersion: '7.40', project: '', bridgeDir: '/x', commands: 0, errors: 0, deferMs: 1, recent: [],
    settings: { paused: false, readonly: false, openOnStart: true, dev: false },
    control: { token: 't', canRestart: false, canUpdate: false, phoneRemote: { on } },
  };
  vi.stubGlobal('fetch', async (url: string) => {
    if (String(url).includes('/MCPBridge/request/')) requests.push(String(url));
    return new Response(String(url).includes('MCPBridge/status') ? `EXTSTATE\tMCPBridge\tstatus\t${JSON.stringify(status)}\n` : '');
  });
  localStorage.setItem('mcp_bridge.usage_stats', '0');
  localStorage.setItem('mcp_bridge.flag_overrides', JSON.stringify(overrides));
  window.history.replaceState(null, '', '/mcp_bridge.html?settings=true');
  vi.resetModules(); // the flag store is read when its module loads
  const [{ App }, { CommandProvider }] = await Promise.all([import('./App.js'), import('../features/command/index.js')]);
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(<CommandProvider><App /></CommandProvider>);
  const panel = within(await within(document.body).findByRole('complementary', { name: 'Settings' }, { timeout: 30_000 }));
  return { panel, requests };
}
const LABEL = 'Control REAPER from your phone';

describe.skipIf(shipsOn)('phone-remote at its default', TIMEOUT, () => {
  it('offers no Phone remote in Settings and never asks the bridge for it', async () => {
    const { panel, requests } = await openSettings({ on: false });
    expect(panel.getByText('Read-only mode')).toBeTruthy();
    expect(panel.queryByText(LABEL)).toBeNull();
    expect(requests).toEqual([]);
  });

  it('keeps the switch of one that is already on, so it can be turned off', async () => {
    const { panel, requests } = await openSettings({ on: true });
    await userEvent.click(panel.getByText(LABEL));
    await waitFor(() => expect(requests).toEqual([expect.stringMatching(/\/request\/remoteoff-t$/)]));
  });
});

describe('phone-remote turned on', TIMEOUT, () => {
  it('offers the switch and turns it on, so the checks above can tell', async () => {
    const { panel, requests } = await openSettings({ on: false, overrides: { 'phone-remote': 'on' } });
    await userEvent.click(panel.getByText(LABEL));
    await waitFor(() => expect(requests).toEqual([expect.stringMatching(/\/request\/remoteon-t$/)]));
  });
});
