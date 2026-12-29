// The hosted site's records endpoint and the bridge, faked for the tests of what the Plugins tab asks and shows.
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { summaryOf, toIndexRow, type PluginRecord } from '@reaper-mcp/plugin-records';
import { recordsClient } from './record-queries.js';
import { localRecords } from './record-source.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

export const siteRecord = (slug: string, name: string, more: Partial<PluginRecord> = {}): PluginRecord => ({
  id: `id-${slug}`, key: `plugins::acme/${slug}`, name, vendor: 'Acme', category: 'eq', layer: 'built-in', matches: [name], contributors: [], updatedAt: 1000, preview: `Notes of ${name}`, ...more,
});

/** Answers `fetch` like the endpoint does. `requests` are the paths asked, `fail` makes the next matching one answer 503 */
export function fakeSite(records: PluginRecord[], elsewhere: (url: string, init?: RequestInit) => Response | undefined = () => undefined) {
  const requests: string[] = [];
  const failing: ((path: string) => boolean)[] = [];
  const local = localRecords(records);
  const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const other = elsewhere(url, init);
    if (other) return other;
    if (!url.startsWith(__RECORDS_API__)) throw new Error(`Unexpected request: ${url}`);
    const path = url.slice(__RECORDS_API__.length);
    requests.push(path);
    const broken = failing.findIndex((f) => f(path));
    if (broken >= 0) {
      failing.splice(broken, 1);
      return json({ error: { code: 'unavailable', message: 'down' } }, 503);
    }
    const params = Object.fromEntries(new URL(url).searchParams);
    if (path.startsWith('/index')) return json({ records: records.map(toIndexRow) });
    if (path.startsWith('/record')) return json(await local.record(params.key));
    const page = await local.page(params);
    return json({ ...page, items: page.items.map(summaryOf) });
  });
  return { requests, fail: (matching: (path: string) => boolean = () => true) => void failing.push(matching) };
}

/** Observers that see nothing until `reachEnd`, which is the viewer scrolling the watched element into view */
export function fakeScrolling() {
  const watching = new Set<(isIntersecting: boolean) => void>();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly seen: (isIntersecting: boolean) => void;
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.seen = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {
        watching.add(this.seen);
      }
      disconnect() {
        watching.delete(this.seen);
      }
    },
  );
  const scroll = (toEnd: boolean) => pass(() => [...watching].forEach((seen) => seen(toEnd)));
  return { reachEnd: () => scroll(true), leaveEnd: () => scroll(false) };
}

/** Does something, then lets every answer and `ms` of time pass (fake timers) */
export async function pass(what: () => void = () => undefined, ms = 50): Promise<void> {
  await act(async () => {
    what();
    await vi.advanceTimersByTimeAsync(ms);
  });
  // Drawing one answer can ask for the next
  for (let i = 0; i < 5; i++) await act(async () => void (await vi.advanceTimersByTimeAsync(1)));
}

export function page() {
  const el = document.createElement('div');
  document.body.append(el);
  let root: Root = createRoot(el);
  // jsdom has neither
  Element.prototype.scrollIntoView ??= () => undefined;
  globalThis.CSS ??= { escape: (text: string) => text.replace(/[^\w-]/g, '\\$&') } as typeof CSS;
  return {
    el,
    show: (node: ReactNode) => pass(() => root.render(node)),
    /** Leaves the tab; a later `show` opens it again */
    leave: async () => {
      await pass(() => root.unmount());
      root = createRoot(el);
    },
    close: () => {
      act(() => root.unmount());
      el.remove();
      recordsClient.clear();
    },
    button: (name: string) => {
      const found = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === name || b.getAttribute('aria-label') === name);
      if (!found) throw new Error(`No button “${name}” in: ${el.textContent}`);
      return found;
    },
  };
}
