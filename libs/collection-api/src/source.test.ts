import { beforeEach, describe, expect, it } from 'vitest';
import { cachedSource, SourceUnavailableError, type Stored } from './index.js';

const TTL = 1000;
const RETRY = 300;

let clock: number;
let loads: number;
let next: () => Promise<string[]>;
let failures: unknown[];
/** What the instances share */
function sharedStore() {
  const shared: { list?: Stored<string>; retryAt?: number } = {};
  const store = {
    read: async () => shared.list,
    write: async (list: Stored<string>) => void (shared.list = list),
    readRetryAt: async () => shared.retryAt,
    writeRetryAt: async (at: number) => void (shared.retryAt = at),
  };
  return { shared, instance: () => cachedSource({ ttlMs: TTL, retryMs: RETRY, now: () => clock, store, load: () => (loads++, next()) }), store };
}

const source = () =>
  cachedSource({
    ttlMs: TTL,
    retryMs: RETRY,
    now: () => clock,
    onError: (e) => failures.push(e),
    load: () => {
      loads++;
      return next();
    },
  });

beforeEach(() => {
  clock = 10_000;
  loads = 0;
  failures = [];
  next = async () => ['a', 'b'];
});

const broken = () => Promise.reject(new Error('down'));

describe('cachedSource', () => {
  it('loads once for readers that arrive together, cold and expired', async () => {
    const list = source();
    const cold = await Promise.all(Array.from({ length: 20 }, () => list.read()));
    expect(loads).toBe(1);
    expect(cold.every((s) => s.items.length === 2 && !s.stale)).toBe(true);

    clock += TTL - 1;
    await list.read();
    expect(loads).toBe(1);

    clock += 1;
    next = async () => ['c'];
    const expired = await Promise.all(Array.from({ length: 20 }, () => list.read()));
    expect(loads).toBe(2);
    expect(expired.map((s) => s.items)).toEqual(Array(20).fill(['c']));
  });

  it('answers with the last complete list while reloading fails, and asks again only at the retry time', async () => {
    const list = source();
    await list.read();
    clock += TTL;
    next = broken;
    expect(await list.read()).toEqual({ items: ['a', 'b'], loadedAt: 10_000, stale: true, retryAt: clock + RETRY });
    expect([loads, failures.length]).toEqual([2, 1]);

    clock += RETRY - 1;
    expect((await list.read()).stale).toBe(true);
    expect(loads).toBe(2);

    clock += 1;
    next = async () => ['back'];
    expect(await list.read()).toMatchObject({ items: ['back'], stale: false });
    expect(loads).toBe(3);
  });

  it('starts from the shared copy, loads only when that is old, and shares what it loaded', async () => {
    const { shared, instance } = sharedStore();
    await instance().read();
    expect([loads, shared.list]).toEqual([1, { items: ['a', 'b'], loadedAt: 10_000 }]);

    clock += TTL - 1;
    expect((await instance().read()).items).toEqual(['a', 'b']);
    expect(loads).toBe(1);

    clock += 1;
    next = broken;
    expect(await instance().read()).toMatchObject({ items: ['a', 'b'], stale: true });
    clock += RETRY;
    next = async () => ['c'];
    expect((await instance().read()).items).toEqual(['c']);
    expect(shared.list).toEqual({ items: ['c'], loadedAt: clock });
  });

  it('answers an expired list at once when it can reload in the background, also in a new instance', async () => {
    const { store } = sharedStore();
    const work: Promise<void>[] = [];
    const instance = () => cachedSource({ ttlMs: TTL, retryMs: RETRY, now: () => clock, store, background: (w) => work.push(w), load: () => (loads++, next()) });
    // Nothing to answer with yet, so the first reader waits
    expect(await instance().read()).toMatchObject({ items: ['a', 'b'], stale: false });
    expect(work).toEqual([]);

    clock += TTL;
    let finish: (list: string[]) => void = () => undefined;
    next = () => new Promise((resolve) => (finish = resolve));
    const list = instance();
    expect(await Promise.all([list.read(), list.read()])).toEqual(Array(2).fill({ items: ['a', 'b'], loadedAt: 10_000, stale: true }));
    expect(loads).toBe(2);
    finish(['c']);
    await Promise.all(work);
    expect(await list.read()).toEqual({ items: ['c'], loadedAt: clock, stale: false });
    expect(loads).toBe(2);
  });

  it('does not repeat another instance’s failure before its retry time', async () => {
    const { instance } = sharedStore();
    const retryAt = clock + 50_000;
    next = () => Promise.reject(Object.assign(new Error('limited'), { retryAt }));
    await expect(instance().read()).rejects.toMatchObject({ retryAt });
    for (let i = 0; i < 20; i++) await expect(instance().read()).rejects.toMatchObject({ retryAt });
    expect(loads).toBe(1);

    clock = retryAt;
    next = async () => ['back'];
    expect((await instance().read()).items).toEqual(['back']);
    // That load ended the wait for the next time too
    clock += TTL;
    next = async () => ['newer'];
    expect((await instance().read()).items).toEqual(['newer']);
  });

  it('waits no longer than an hour, whatever the failure asks', async () => {
    const { instance } = sharedStore();
    next = () => Promise.reject(Object.assign(new Error('limited'), { retryAt: clock + 86_400_000 }));
    await expect(instance().read()).rejects.toMatchObject({ retryAt: clock + 3_600_000 });
    clock += 3_600_000;
    next = async () => ['back'];
    expect((await instance().read()).items).toEqual(['back']);
  });

  it('takes a list another instance loaded while it waits to retry, looking at most once a minute', async () => {
    const { shared, store, instance } = sharedStore();
    let looks = 0;
    const read = store.read;
    store.read = async () => (looks++, read());
    const waiting = instance();
    next = () => Promise.reject(Object.assign(new Error('limited'), { retryAt: clock + 10_000_000 }));
    await expect(waiting.read()).rejects.toBeInstanceOf(SourceUnavailableError);
    for (let i = 0; i < 20; i++) await expect(waiting.read()).rejects.toBeInstanceOf(SourceUnavailableError);
    expect(looks).toBe(1);

    clock += 60_000;
    shared.list = { items: ['theirs'], loadedAt: clock };
    expect(await waiting.read()).toMatchObject({ items: ['theirs'], stale: false });
    expect([looks, loads]).toEqual([2, 1]);
  });

  it('works without the shared copy when that fails', async () => {
    const list = cachedSource({ ttlMs: TTL, retryMs: RETRY, now: () => clock, load: next, store: { read: broken, write: broken, readRetryAt: broken, writeRetryAt: broken }, onError: (e) => failures.push(e) });
    expect(await list.read()).toMatchObject({ items: ['a', 'b'], stale: false });
    // Each of the four uses was reported
    expect(failures).toHaveLength(4);
  });

  it('has nothing to answer with when the first load fails, and waits as long as the failure asks', async () => {
    const list = source();
    const retryAt = clock + 5_000;
    next = () => Promise.reject(Object.assign(new Error('limited'), { retryAt }));
    await expect(list.read()).rejects.toMatchObject({ retryAt });
    clock = retryAt - 1;
    await expect(list.read()).rejects.toBeInstanceOf(SourceUnavailableError);
    expect(loads).toBe(1);
    clock = retryAt;
    next = async () => ['a'];
    expect((await list.read()).items).toEqual(['a']);
  });
});
