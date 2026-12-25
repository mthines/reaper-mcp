import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILTIN_CACHE_KEY, BUILTIN_RETRY_MS, keepBuiltInFresh, readBuiltInCache, type BuiltInCacheKey, type BuiltInEnv } from './builtin-cache.js';
import type { PluginRecord } from './plugins.js';

const HOUR = 60 * 60_000;
const key: BuiltInCacheKey = { api: 'https://lk.test/v1', version: '1.0.0' };
const record = (name: string): PluginRecord => ({ key: `plugins::x/${name}`, name, vendor: 'X', category: 'eq', layer: 'built-in', matches: [], updatedAt: 0, preview: '' });
const stored = (at: number, over: Record<string, unknown> = {}) => JSON.stringify({ ...key, at, records: [record('cached')], ...over });

/** A window whose clock is vitest's (so timers and Date agree), with a page that can be hidden and shown. */
function windowWith(initial?: string) {
  const data = new Map<string, string>(initial ? [[BUILTIN_CACHE_KEY, initial]] : []);
  const listeners = new Set<() => void>();
  let hidden = false;
  const env: BuiltInEnv = {
    storage: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) },
    now: () => Date.now(),
    hidden: () => hidden,
    onVisible(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
  return {
    env,
    data,
    setHidden(value: boolean) {
      hidden = value;
      if (!value) listeners.forEach((cb) => cb());
    },
  };
}

function start(win: ReturnType<typeof windowWith>, over: { load?: () => Promise<PluginRecord[]>; force?: boolean } = {}) {
  const load = vi.fn(over.load ?? (async () => [record('loaded')]));
  const onLoaded = vi.fn();
  const onFailed = vi.fn();
  const stop = keepBuiltInFresh({ key, load, retryAt: () => -Infinity, onLoaded, onFailed, force: over.force, env: win.env });
  return { load, onLoaded, onFailed, stop };
}

describe('built-in records refresh', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('asks nothing while a fresh cache exists, however long the window stays open', async () => {
    const win = windowWith(stored(Date.now() - 1 * HOUR));
    const w = start(win);
    await vi.advanceTimersByTimeAsync(4 * HOUR); // 5 h old: still inside the 6 h TTL
    expect(w.load).not.toHaveBeenCalled();
    expect(w.onLoaded).not.toHaveBeenCalled();
    expect(readBuiltInCache(key, win.env)?.records.map((r) => r.name)).toEqual(['cached']);
    w.stop();
  });

  it('loads once and stores the answer with its time when a stale cache is visible', async () => {
    const win = windowWith(stored(Date.now() - 7 * HOUR));
    const w = start(win);
    await vi.advanceTimersByTimeAsync(0);
    expect(w.load).toHaveBeenCalledTimes(1);
    expect(w.onLoaded).toHaveBeenCalledWith([record('loaded')]);
    expect(readBuiltInCache(key, win.env)).toEqual({ records: [record('loaded')], at: Date.now() });
    w.stop();
  });

  it('makes no request for a stale cache while the window is hidden, and one when it is shown', async () => {
    const win = windowWith(stored(Date.now() - 7 * HOUR));
    win.setHidden(true);
    const w = start(win);
    await vi.advanceTimersByTimeAsync(3 * HOUR);
    expect(w.load).not.toHaveBeenCalled();
    win.setHidden(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(w.load).toHaveBeenCalledTimes(1);
    w.stop();
  });

  it('loads once per TTL for a window that stays visible all day', async () => {
    const win = windowWith();
    const w = start(win);
    await vi.advanceTimersByTimeAsync(24 * HOUR - 60_000);
    expect(w.load).toHaveBeenCalledTimes(4); // 0, 6, 12 and 18 hours: the old poll made 144
    w.stop();
  });

  it('lets a second window of the same origin reuse what the first one stored', async () => {
    const storage = windowWith();
    const first = start(storage);
    await vi.advanceTimersByTimeAsync(0);
    const second = start(storage);
    await vi.advanceTimersByTimeAsync(HOUR);
    expect(first.load).toHaveBeenCalledTimes(1);
    expect(second.load).not.toHaveBeenCalled();
    first.stop();
    second.stop();
  });

  it('keeps the shown records and waits before retrying after a failed load', async () => {
    const win = windowWith(stored(Date.now() - 7 * HOUR));
    const w = start(win, { load: async () => Promise.reject(new TypeError('Failed to fetch')) });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.onFailed).toHaveBeenCalledTimes(1);
    expect(w.onLoaded).not.toHaveBeenCalled();
    expect(readBuiltInCache(key, win.env)?.records.map((r) => r.name)).toEqual(['cached']); // the old copy stays
    await vi.advanceTimersByTimeAsync(BUILTIN_RETRY_MS - 5 * 60_000);
    expect(w.load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(w.load).toHaveBeenCalledTimes(2);
    w.stop();
  });

  it('treats an empty answer as a failed load', async () => {
    const win = windowWith(stored(Date.now() - 7 * HOUR));
    const w = start(win, { load: async () => [] });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.onFailed).toHaveBeenCalledWith(new Error('LoreKit returned no built-in records'));
    expect(w.onLoaded).not.toHaveBeenCalled();
    expect(readBuiltInCache(key, win.env)?.records.map((r) => r.name)).toEqual(['cached']); // nothing new stored
    await vi.advanceTimersByTimeAsync(BUILTIN_RETRY_MS - 5 * 60_000);
    expect(w.load).toHaveBeenCalledTimes(1);
    w.stop();
  });

  it('adopts a fresh cache another window stored, without a request', async () => {
    const win = windowWith(stored(Date.now() - 7 * HOUR));
    win.setHidden(true);
    const w = start(win);
    win.data.set(BUILTIN_CACHE_KEY, stored(Date.now(), { records: [record('other')] }));
    win.setHidden(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(w.onLoaded).toHaveBeenCalledWith([record('other')]);
    expect(w.load).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(HOUR); // the same copy is not announced twice
    expect(w.onLoaded).toHaveBeenCalledTimes(1);
    w.stop();
  });

  it('a forced load goes past a fresh cache and a hidden window', async () => {
    const win = windowWith(stored(Date.now()));
    win.setHidden(true);
    const w = start(win, { force: true });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.load).toHaveBeenCalledTimes(1);
    expect(w.onLoaded).toHaveBeenCalledTimes(1);
    w.stop();
  });

  it('drops an answer that arrives after the window stopped asking', async () => {
    const win = windowWith();
    let answer: (r: PluginRecord[]) => void = () => undefined;
    const w = start(win, { load: () => new Promise((resolve) => (answer = resolve)) });
    w.stop();
    answer([record('late')]);
    await vi.advanceTimersByTimeAsync(0);
    expect(w.onLoaded).not.toHaveBeenCalled();
  });

  it.each([
    ['corrupt', 'not json{'],
    ['an empty object', '{}'],
    ['records that are not a list', stored(Date.now(), { records: 'x' })],
    ['another LoreKit address', stored(Date.now(), { api: 'https://other.test/v1' })],
    ['another page version', stored(Date.now(), { version: '0.9.0' })],
    ['a time in the future', stored(Date.now() + HOUR)],
  ])('ignores an unusable cache: %s', async (_name, raw) => {
    const win = windowWith(raw);
    expect(readBuiltInCache(key, win.env)).toBeNull();
    const w = start(win);
    await vi.advanceTimersByTimeAsync(0);
    expect(w.load).toHaveBeenCalledTimes(1); // loaded as if there were no cache
    w.stop();
  });

  it('works without usable storage', async () => {
    const win = windowWith();
    const throwing: BuiltInEnv = {
      ...win.env,
      storage: {
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('quota');
        },
      },
    };
    expect(readBuiltInCache(key, throwing)).toBeNull();
    const load = vi.fn(async () => [record('loaded')]);
    const onLoaded = vi.fn();
    const stop = keepBuiltInFresh({ key, load, retryAt: () => -Infinity, onLoaded, onFailed: vi.fn(), env: throwing });
    await vi.advanceTimersByTimeAsync(0);
    expect(onLoaded).toHaveBeenCalledWith([record('loaded')]);
    stop();
  });
});
