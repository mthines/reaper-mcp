// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TrackEvent } from '../../lib/analytics.js';
import { fetchUserEntries, recordsClient } from '../plugins/index.js';
import { useInfluences, type InfluenceFeed } from './useInfluences.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const analytics = vi.hoisted(() => ({ track: vi.fn<(event: TrackEvent) => void>() }));
vi.mock('../../lib/analytics.js', () => analytics);

const row = (key: string) => ({ id: key, key, value: `# ${key.split('::').pop()}`, tags: ['influence'], updated_at: '2026-01-01T00:00:00Z' });

/** The site's built-in list and LoreKit's REST API, each able to fail */
function fakeWorld() {
  const world = { requests: [] as string[], auth: [] as (string | null)[], site: 200, lorekit: 200 };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    world.requests.push(url);
    if (url.startsWith(__RECORDS_API__)) {
      return new Response(JSON.stringify({ records: [{ key: 'influences::marlo/drums', value: '# Marlo drums', tags: [], updatedAt: 1, patterns: 2 }] }), { status: world.site });
    }
    world.auth.push(new Headers(init?.headers).get('Authorization'));
    return new Response(JSON.stringify({ entries: [row('user::influences::june/drums'), row('user::influences::june/drums/fills')], hasMore: false }), { status: world.lorekit, headers: world.lorekit === 429 ? { 'Retry-After': '3600' } : {} });
  });
  return world;
}

let root: Root | undefined;
let feed: InfluenceFeed;
const keep = (next: InfluenceFeed) => void (feed = next);
function Probe({ enabled, token }: { enabled: boolean; token: string | null }) {
  keep(useInfluences(enabled, token));
  return null;
}
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
async function show(enabled: boolean, token: string | null) {
  root ??= createRoot(document.createElement('div'));
  await act(async () => root?.render(<Probe enabled={enabled} token={token} />));
  await settle();
}
const listed = () => feed.influences.map((i) => `${i.layer} ${i.id} ${i.patternCount}`);

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  recordsClient.clear();
  vi.unstubAllGlobals();
  analytics.track.mockClear();
});

describe('useInfluences', () => {
  it('asks nothing while it is off', async () => {
    const world = fakeWorld();
    await show(false, 'lk_ro_x');
    expect(world.requests).toEqual([]);
    expect(feed.influences).toEqual([]);
  });

  it('reads the built-in list only, without a token', async () => {
    const world = fakeWorld();
    await show(true, null);
    expect(world.requests).toEqual([`${__RECORDS_API__}/influences`]);
    expect([listed(), feed.userLayer, feed.problem]).toEqual([['built-in marlo/drums 2'], 'off', undefined]);
  });

  it('adds your own records, read with your token', async () => {
    const world = fakeWorld();
    await show(true, 'lk_ro_x');
    const lorekit = new URL(world.requests.find((u) => u.startsWith(__LOREKIT_API__)) as string);
    expect([lorekit.searchParams.get('key_prefix'), lorekit.searchParams.get('tags'), world.auth]).toEqual(['user::influences::', 'influence', ['Bearer lk_ro_x']]);
    expect([listed(), feed.userLayer]).toEqual([['user june/drums 1', 'built-in marlo/drums 2'], 'on']);
  });

  it('never sends a token that can write', async () => {
    const world = fakeWorld();
    await show(true, 'lk_rw_x');
    expect(world.requests.filter((u) => u.startsWith(__LOREKIT_API__))).toEqual([]);
    expect(feed.problem).toContain('read-only');
  });

  it('waits out LoreKit’s Retry-After, also after another read got it and on Try again', async () => {
    const world = fakeWorld();
    world.lorekit = 429;
    // The Plugins tab's read, with the same token
    await expect(fetchUserEntries(__LOREKIT_API__, 'lk_ro_limited', 'user::plugins::', 'plugin-knowledge')).rejects.toThrow('429');
    world.lorekit = 200;
    world.requests.length = 0;
    await show(true, 'lk_ro_limited');
    await act(async () => feed.retry?.());
    await settle();
    expect(world.requests.filter((u) => u.startsWith(__LOREKIT_API__))).toEqual([]);
    expect(feed.problem).toBe('Your influences couldn’t be loaded: it answered 429.');
  });

  it('reports a replaced token that fails too', async () => {
    const world = fakeWorld();
    world.lorekit = 401;
    await show(true, 'lk_ro_old');
    await show(true, 'lk_ro_new');
    expect(analytics.track.mock.calls.filter(([event]) => event.name === 'knowledge_load_failed')).toHaveLength(2);
  });

  it('says which of the two failed, and asks again on retry', async () => {
    const world = fakeWorld();
    world.site = 503;
    world.lorekit = 401;
    await show(true, 'lk_ro_x');
    expect(feed.problem).toBe('Built-in influences couldn’t be loaded: it answered 503. Your influences couldn’t be loaded: it answered 401.');
    expect([feed.userLayer, feed.loading, feed.builtInMissing]).toEqual(['error', false, true]);
    // Each failure is reported under its own layer
    expect(analytics.track.mock.calls.map(([event]) => event)).toEqual(
      expect.arrayContaining([
        { name: 'knowledge_load_failed', layer: 'built-in', reason: 'http_5xx' },
        { name: 'knowledge_load_failed', layer: 'user', reason: 'token_refused' },
      ]),
    );
    world.site = 200;
    world.lorekit = 200;
    await act(async () => feed.retry?.());
    await settle();
    expect([listed().length, feed.problem, feed.retry, feed.builtInMissing]).toEqual([2, undefined, undefined, false]);
  });
});
