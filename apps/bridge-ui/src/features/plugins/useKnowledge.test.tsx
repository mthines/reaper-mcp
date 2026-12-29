// @vitest-environment jsdom
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoreKitEntry } from '@reaper-mcp/plugin-records';
import type { KnowledgeFeed } from './plugins.js';
import { recordsClient } from './record-queries.js';
import { useKnowledge } from './useKnowledge.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const HOUR = 60 * 60_000;
const mine: LoreKitEntry = { id: 'u1', key: 'user::plugins::auburn-sounds/graillon-3', tags: ['plugin-knowledge', 'layer::user', 'category::pitch', 'fx::Graillon 3'], value: '# Graillon 3\n\nPitch.' };
const bridgeBody = 'EXTSTATE\tMCPBridge\tused\t{"v":1,"fx":[]}\nEXTSTATE\tMCPBridge\tinstalled\t{"v":1,"supported":true,"fx":[{"n":"VST3: Pro-Q 3 (FabFilter)","t":"VST3"}]}';

let root: Root;
let feed: KnowledgeFeed | undefined;
let hidden = false;
let memories: { layer: 'user' | 'write'; auth: string }[];
let limited: Response | undefined;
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
const loads = (layer: 'user' | 'write') => memories.filter((m) => m.layer === layer).length;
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
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    hidden = false;
    feed = undefined;
    memories = [];
    limited = undefined;
    bridge = bridgeBody;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.startsWith('/_/')) return new Response(bridge);
      // One built-in record; how often it is asked for is record-cache.test.tsx's
      if (url.startsWith(__RECORDS_API__)) return new Response(JSON.stringify({ records: [['plugins::fabfilter/pro-q-3', ['Pro-Q 3'], 'eq', 'FabFilter', 90]] }));
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization ?? '';
      if (init?.method === 'POST') {
        memories.push({ layer: 'write', auth });
        return new Response('{}');
      }
      memories.push({ layer: 'user', auth });
      if (auth !== 'Bearer lk_ro_other' && limited) return limited.clone();
      return new Response(JSON.stringify({ entries: [mine], hasMore: false }));
    });
    root = createRoot(document.createElement('div'));
  });
  afterEach(() => {
    act(() => root.unmount());
    recordsClient.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('hands out the same feed until a poll brings a different list, so the page matches plugins only when something changed', async () => {
    await mount();
    await advance(1);
    const first = feed;
    expect(first?.records).toHaveLength(1);
    await advance(60_000); // the project's FX polled 12 times, the installed list twice
    expect(feed).toBe(first);

    bridge = bridgeBody.replace('"fx":[]', '"fx":[{"n":"VST3: Pro-Q 3 (FabFilter)","c":2}]');
    await advance(5_000);
    expect(feed?.used).toEqual([{ name: 'VST3: Pro-Q 3 (FabFilter)', count: 2 }]);
    bridge = bridge.replace('"t":"VST3"}', '"t":"VST3"},{"n":"JS: New","t":"JS"}');
    await advance(30_000);
    expect(feed?.installed.map((f) => f.name)).toEqual(['VST3: Pro-Q 3 (FabFilter)', 'JS: New']);
  });

  it('asks for the viewer’s records with their token, not while the window is hidden, and again when it is shown', async () => {
    await mount('lk_ro_mine');
    expect(memories).toEqual([{ layer: 'user', auth: 'Bearer lk_ro_mine' }]);
    await setHidden(true);
    await advance(3 * HOUR);
    expect(loads('user')).toBe(1);
    await setHidden(false);
    expect(loads('user')).toBe(2);
  });

  it('honors Retry-After through polling, visibility, publish, and remount', async () => {
    const fortyMinutes = 40 * 60_000;
    await mount('lk_ro_limited', 'lk_rw_publish');
    limited = new Response('', { status: 429, headers: { 'Retry-After': new Date(Date.now() + fortyMinutes).toUTCString() } });
    await publishOwn();
    expect(feed?.records.map((r) => r.name)).toContain('Graillon 3');
    expect(feed?.problem).toContain('429');
    await advance(fortyMinutes - 1);
    await setHidden(true);
    await setHidden(false);
    await publishOwn();
    expect(loads('user')).toBe(2);

    await mount('lk_ro_other');
    expect(memories.at(-1)).toEqual({ layer: 'user', auth: 'Bearer lk_ro_other' });
    act(() => root.unmount());
    root = createRoot(document.createElement('div'));
    await mount('lk_ro_limited');
    expect(loads('user')).toBe(3);

    limited = undefined;
    await advance(1);
    await setHidden(false);
    expect(loads('user')).toBe(4);
    expect(feed?.problem).toBeUndefined();
  });

  it.each([undefined, '1.5', 'tomorrow'])('waits the usual ten minutes when Retry-After is %s', async (header) => {
    const minute = 60_000;
    limited = new Response('', { status: 429, headers: header === undefined ? {} : { 'Retry-After': header } });
    await mount('lk_ro_fallback');
    await setHidden(false);
    await advance(10 * minute - 1_001);
    expect(loads('user')).toBe(1);
    await advance(1_001);
    expect(loads('user')).toBe(2);
  });
});
