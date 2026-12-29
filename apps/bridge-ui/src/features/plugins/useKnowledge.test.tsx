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
let limited: Partial<Record<'built-in' | 'user', Response>>;
let bridge: string;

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
const publishOwn = () => act(async () => {
  const own = feed?.records.find((r) => r.layer === 'user');
  if (!own || !feed?.publish) throw new Error('Expected a personal record and publish access');
  await feed.publish(own, { removeCopy: false });
});

describe('useKnowledge request cadence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00Z'));
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
    hidden = false;
    feed = undefined;
    memories = [];
    limited = {};
    bridge = bridgeBody;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.startsWith('/_/')) return new Response(bridge);
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization ?? '';
      if (init?.method === 'POST') {
        memories.push({ layer: 'write', auth });
        return new Response('{}');
      }
      const layer = url.includes('user%3A%3Aplugins') ? 'user' : 'built-in';
      memories.push({ layer, auth });
      const response = limited[layer];
      if (auth !== 'Bearer lk_ro_other' && response) return response.clone();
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

  it('hands out the same feed until a poll brings a different list, so the page matches plugins only when something changed', async () => {
    cacheAge(0);
    await mount();
    const first = feed;
    await advance(60_000); // the project's FX polled 12 times, the installed list twice
    expect(feed).toBe(first);

    bridge = bridgeBody.replace('"fx":[]', '"fx":[{"n":"VST3: Pro-Q 3 (FabFilter)","c":2}]');
    await advance(5_000);
    expect(feed?.used).toEqual([{ name: 'VST3: Pro-Q 3 (FabFilter)', count: 2 }]);
    bridge = bridge.replace('"t":"VST3"}', '"t":"VST3"},{"n":"JS: New","t":"JS"}');
    await advance(30_000);
    expect(feed?.installed.map((f) => f.name)).toEqual(['VST3: Pro-Q 3 (FabFilter)', 'JS: New']);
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

  it('honors Retry-After on both layers through polling, visibility, publish, and remount', async () => {
    const fortyMinutes = 40 * 60_000;
    cacheAge(0);
    await mount('lk_ro_limited', 'lk_rw_publish');
    limited = {
      'built-in': new Response('', { status: 429, headers: { 'Retry-After': '2400' } }),
      user: new Response('', { status: 429, headers: { 'Retry-After': new Date(Date.now() + fortyMinutes).toUTCString() } }),
    };
    await publishOwn();
    expect(feed?.records.map((r) => r.name)).toEqual(['Cached Old', 'Graillon 3']);
    expect(feed?.problem).toContain('429');
    // Keep the built-in copy fresh: only the deferred publish should trigger its reload.
    await advance(fortyMinutes - 1);
    await setHidden(true);
    await setHidden(false);
    await publishOwn();
    expect([loads('built-in'), loads('user')]).toEqual([1, 2]);

    await mount('lk_ro_other');
    expect(memories.at(-1)).toEqual({ layer: 'user', auth: 'Bearer lk_ro_other' });
    act(() => root.unmount());
    root = createRoot(document.createElement('div'));
    await mount('lk_ro_limited');
    expect([loads('built-in'), loads('user')]).toEqual([1, 3]);

    limited = {};
    await advance(1);
    await setHidden(false);
    expect([loads('built-in'), loads('user')]).toEqual([2, 4]);
    expect(feed?.records.map((r) => r.name)).toEqual(['FabFilter Pro-Q 3', 'Graillon 3']);
    expect(feed?.problem).toBeUndefined();
    await setHidden(false);
    expect(loads('built-in')).toBe(2);
  });

  it('retries a deferred forced refresh on the timer even while the built-in cache is fresh', async () => {
    cacheAge(0);
    await mount(__LOREKIT_TOKEN__, 'lk_rw_publish');
    limited = { 'built-in': new Response('', { status: 429, headers: { 'Retry-After': '2400' } }) };
    await publishOwn();
    limited = {};
    await advance(40 * 60_000 - 1);
    // The same credential can still read the other layer.
    expect([loads('built-in'), loads('user')]).toEqual([1, 5]);
    await advance(1);
    expect([loads('built-in'), loads('user')]).toEqual([2, 6]);
    expect(feed?.records.map((r) => r.name)).toEqual(['FabFilter Pro-Q 3', 'Graillon 3']);
  });

  it.each([undefined, '1.5', 'tomorrow'])('keeps the existing Retry-After fallback for %s', async (header) => {
    const minute = 60_000;
    const response = new Response('', { status: 429, headers: header === undefined ? {} : { 'Retry-After': header } });
    limited = { 'built-in': response, user: response };
    await mount('lk_ro_fallback');
    await setHidden(false);
    await advance(10 * minute - 1_001);
    expect([loads('built-in'), loads('user')]).toEqual([1, 1]);
    await advance(1_001);
    expect([loads('built-in'), loads('user')]).toEqual([1, 2]);
    await advance(20 * minute);
    expect([loads('built-in'), loads('user')]).toEqual([2, 4]);
  });
});
