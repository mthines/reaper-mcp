import { beforeEach, describe, expect, it } from 'vitest';
import { cachedSource, SourceUnavailableError } from './index.js';

const TTL = 1000;
const RETRY = 300;

let clock: number;
let loads: number;
let next: () => Promise<string[]>;
let failures: unknown[];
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
    expect(await list.read()).toEqual({ items: ['a', 'b'], loadedAt: 10_000, stale: true });
    expect([loads, failures.length]).toEqual([2, 1]);

    clock += RETRY - 1;
    expect((await list.read()).stale).toBe(true);
    expect(loads).toBe(2);

    clock += 1;
    next = async () => ['back'];
    expect(await list.read()).toMatchObject({ items: ['back'], stale: false });
    expect(loads).toBe(3);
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
