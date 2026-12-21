// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILTIN_CACHE_KEY } from './builtin-cache.js';
import type { LoreKitEntry } from './lorekit.js';
import type { KnowledgeFeed } from './plugins.js';
import { useKnowledge } from './useKnowledge.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const HOUR = 60 * 60_000;
const proQ = { id: 'b1', key: 'plugins::fabfilter/pro-q-3', tags: ['plugin-knowledge', 'layer::built-in', 'category::eq', 'fx::Pro-Q 3'], value: '# FabFilter Pro-Q 3\n\nEQ.' };
const mine: LoreKitEntry = { id: 'u1', key: 'user::plugins::auburn-sounds/graillon-3', tags: ['plugin-knowledge', 'layer::user', 'category::pitch', 'fx::Graillon 3'], value: '# Graillon 3\n\nPitch.' };
const cachedRecord = { key: 'plugins::cached/old', name: 'Cached Old', vendor: '', category: 'eq', layer: 'built-in', matches: [], updatedAt: 0, preview: '' };
const bridgeBody = 'EXTSTATE\tMCPBridge\tused\t{"v":1,"fx":[]}\nEXTSTATE\tMCPBridge\tinstalled\t{"v":1,"supported":true,"fx":[{"n":"VST3: Pro-Q 3 (FabFilter)","t":"VST3"}]}';

let root: Root;
let feed: KnowledgeFeed | undefined;
let hidden = false;
let memories: { layer: 'built-in' | 'user' | 'write'; auth: string }[];

const seen = (f: KnowledgeFeed | undefined) => {
  feed = f;
};

function Probe({ userToken, publishToken }: { userToken: string | null; publishToken: string | null }) {
  const latest = useKnowledge(true, userToken, publishToken);
  useEffect(() => seen(latest));
  return null;
}

const mount = (userToken: string | null = null, publishToken: string | null = null) =>
  act(async () => {
    root.render(<Probe userToken={userToken} publishToken={publishToken} />);
    await vi.advanceTimersByTimeAsync(0);
  });
const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const setHidden = (value: boolean) =>
  act(async () => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(0);
  });
const cacheAge = (ms: number) =>
  localStorage.setItem(BUILTIN_CACHE_KEY, JSON.stringify({ api: __LOREKIT_API__, version: __VERSION__, at: Date.now() - ms, records: [cachedRecord] }));
const loads = (layer: 'built-in' | 'user' | 'write') => memories.filter((m) => m.layer === layer).length;

describe('useKnowledge request cadence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00Z'));
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
    hidden = false;
    feed = undefined;
    memories = [];
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.startsWith('/_/')) return new Response(bridgeBody);
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization ?? '';
      if (init?.method === 'POST') {
        memories.push({ layer: 'write', auth });
        return new Response('{}');
      }
      const layer = url.includes('user%3A%3Aplugins') ? 'user' : 'built-in';
      memories.push({ layer, auth });
      return new Response(JSON.stringify({ entries: [layer === 'user' ? mine : proQ], hasMore: false }));
    });
    root = createRoot(document.createElement('div'));
  });
  afterEach(() => {
    act(() => root.unmount());
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('paints the cached built-in records at once and asks LoreKit for them only when the copy is old', async () => {
    cacheAge(1 * HOUR);
    await mount();
    expect(feed?.records.map((r) => r.name)).toEqual(['Cached Old']);
    await advance(4 * HOUR);
    expect(loads('built-in')).toBe(0);
    await advance(2 * HOUR); // 7 h old
    expect(loads('built-in')).toBe(1);
    expect(feed?.records.map((r) => r.name)).toEqual(['FabFilter Pro-Q 3']);
  });

  it('loads the built-in records once for a window that has no cache, and keeps them for the day', async () => {
    await mount();
    expect(loads('built-in')).toBe(1);
    await advance(5 * HOUR);
    expect(loads('built-in')).toBe(1);
  });

  it('asks for nothing while the window is hidden, and for what is due when it is shown again', async () => {
    cacheAge(0);
    await mount('lk_ro_mine');
    expect(loads('user')).toBe(1);
    await setHidden(true);
    cacheAge(7 * HOUR);
    await advance(3 * HOUR);
    expect(loads('built-in')).toBe(0);
    expect(loads('user')).toBe(1);
    await setHidden(false);
    expect(loads('built-in')).toBe(1);
    expect(loads('user')).toBe(2);
    expect(memories.find((m) => m.layer === 'user')?.auth).toBe('Bearer lk_ro_mine');
  });

  it('reads the built-in records again at once after a publish, whatever the cache says', async () => {
    cacheAge(0);
    await mount('lk_ro_mine', 'lk_rw_publish');
    const own = feed?.records.find((r) => r.layer === 'user');
    expect(own).toBeDefined();
    expect(loads('built-in')).toBe(0);
    await act(async () => {
      await feed?.publish?.(own!, { removeCopy: false });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(loads('write')).toBe(1);
    expect(loads('built-in')).toBe(1);
  });
});
