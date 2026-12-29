import { describe, expect, it } from 'vitest';
import { ApiError, cachedSource, collectionEndpoint, endpoint, type Collection } from './index.js';

interface City {
  name: string;
  country: string;
  people: number;
  mayorsPhone: string;
}
const cities: Collection<City> = {
  id: (c) => c.name,
  search: (c) => [c.name, c.country],
  filters: { country: (c) => c.country },
  sorts: { people: (c) => c.people },
  defaultSort: '-people',
  defaultLimit: 2,
  maxLimit: 3,
};
const atlas: City[] = [
  { name: 'Aarhus', country: 'DK', people: 290, mayorsPhone: '1' },
  { name: 'Lyon', country: 'FR', people: 520, mayorsPhone: '2' },
  { name: 'Odense', country: 'DK', people: 180, mayorsPhone: '3' },
  { name: 'Paris', country: 'FR', people: 2100, mayorsPhone: '4' },
];

interface Ticket {
  id: number;
  labels: string[];
  opened: number;
}
const tickets: Collection<Ticket> = {
  id: (t) => String(t.id),
  search: (t) => t.labels,
  filters: { label: (t) => t.labels },
  above: { openedAfter: (t) => t.opened },
  sorts: { opened: (t) => t.opened },
  defaultSort: 'opened',
};
const backlog: Ticket[] = [
  { id: 1, labels: ['bug', 'ui'], opened: 30 },
  { id: 2, labels: ['bug'], opened: 10 },
  { id: 3, labels: ['docs'], opened: 20 },
];

const cache = { browser: 30, cdn: 600 };
const from = <T,>(load: () => Promise<T[]>) => cachedSource({ load, ttlMs: 60_000, retryMs: 5_000 });
const call = async (handle: (r: Request) => Promise<Response>, path: string, init?: RequestInit) => {
  const res = await handle(new Request(`https://api.test/${path}`, init));
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
};

const cityApi = collectionEndpoint({ collection: cities, source: from(async () => atlas), view: ({ name, country }) => ({ name, country }), cache });
const ticketApi = collectionEndpoint({ collection: tickets, source: from(async () => backlog), view: (t) => t.id, cache });

describe('collectionEndpoint', () => {
  it('serves two unrelated lists from their definitions alone', async () => {
    const first = await call(cityApi, 'cities');
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ items: [{ name: 'Paris', country: 'FR' }, { name: 'Lyon', country: 'FR' }], total: 4 });
    const second = await call(cityApi, `cities?cursor=${first.body.nextCursor}`);
    expect(second.body).toEqual({ items: [{ name: 'Aarhus', country: 'DK' }, { name: 'Odense', country: 'DK' }], total: 4, nextCursor: null });
    expect((await call(cityApi, 'cities?q=dk&limit=3')).body.total).toBe(2);

    expect((await call(ticketApi, 'tickets?label=bug&facet=label')).body).toEqual({
      items: [2, 1],
      total: 2,
      nextCursor: null,
      facets: { label: [{ value: 'bug', count: 2 }, { value: 'ui', count: 1 }] },
    });
    expect((await call(ticketApi, 'tickets?openedAfter=10')).body.items).toEqual([3, 1]);
    // Each keeps to its own definition
    expect((await call(ticketApi, 'tickets?country=DK')).status).toBe(400);
    expect((await call(cityApi, 'cities?limit=4')).body.error.code).toBe('invalid_limit');
  });

  it('can be read from any origin and reused by the CDN', async () => {
    const ok = await call(cityApi, 'cities', { headers: { Origin: 'http://localhost:8099' } });
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(ok.headers.get('Cache-Control')).toBe('public, max-age=30, s-maxage=600, stale-while-revalidate=60');
    const preflight = await call(cityApi, 'cities', { method: 'OPTIONS' });
    expect([preflight.status, preflight.headers.get('Access-Control-Allow-Methods')]).toEqual([204, 'GET, HEAD, OPTIONS']);
    const head = await call(cityApi, 'cities', { method: 'HEAD' });
    expect([head.status, head.body]).toEqual([200, null]);
  });

  it.each([
    ['fresh', 0, 'public, max-age=300, s-maxage=7000, stale-while-revalidate=60'],
    ['half-aged', 3_500_900, 'public, max-age=300, s-maxage=3500, stale-while-revalidate=60'],
    ['nearly expired', 6_830_000, 'public, max-age=170, s-maxage=170, stale-while-revalidate=60'],
    ['about to expire', 6_990_000, 'public, max-age=60, s-maxage=60, stale-while-revalidate=60'],
  ])('lets an answer from a %s list be reused only as long as the list is', async (_name, age, header) => {
    let clock = 1_000_000;
    const now = () => clock;
    const source = cachedSource({ load: async () => atlas, ttlMs: 7_000_000, retryMs: 5_000, now });
    const api = collectionEndpoint({ collection: cities, source, view: (c) => c.name, cache: { browser: 300, cdn: 7000 }, now });
    await call(api, 'cities');
    clock += age;
    // An answer nobody asked for before is no fresher than the list behind it
    expect((await call(api, 'cities?q=lyon')).headers.get('Cache-Control')).toBe(header);
  });

  it('lets a list that could not be reloaded be reused until the next try, when a newer one can be there', async () => {
    let clock = 1_000_000;
    const now = () => clock;
    const work: Promise<void>[] = [];
    let load = async () => atlas;
    const source = cachedSource({ load: () => load(), ttlMs: 600_000, retryMs: 5_000, now, background: (w) => work.push(w) });
    const api = collectionEndpoint({ collection: cities, source, view: (c) => c.name, cache: { browser: 300, cdn: 3000 }, now });
    const lifetime = async () => (await call(api, 'cities')).headers.get('Cache-Control');
    await lifetime();
    clock += 600_000;
    load = () => Promise.reject(Object.assign(new Error('limited'), { retryAt: clock + 1_800_000 }));
    // The reload runs behind this answer, so a new list may be there in a moment
    expect(await lifetime()).toBe('public, max-age=60, s-maxage=60, stale-while-revalidate=60');
    await Promise.all(work);
    expect(await lifetime()).toBe('public, max-age=300, s-maxage=1800, stale-while-revalidate=60');
    clock += 1_700_000;
    expect(await lifetime()).toBe('public, max-age=100, s-maxage=100, stale-while-revalidate=60');
    clock += 90_000;
    expect(await lifetime()).toBe('public, max-age=60, s-maxage=60, stale-while-revalidate=60');
  });

  it('answers every failure in one shape that is never cached', async () => {
    const down = collectionEndpoint({ collection: cities, view: (c) => c, cache, source: from<City>(() => Promise.reject(new Error('password=hunter2'))) });
    const failures = [
      [await call(cityApi, 'cities?nope=1'), 400, 'unknown_parameter'],
      [await call(cityApi, 'cities', { method: 'POST' }), 405, 'method_not_allowed'],
      [await call(down, 'cities'), 503, 'unavailable'],
    ] as const;
    for (const [res, status, code] of failures) {
      expect(res.status).toBe(status);
      expect(res.body).toEqual({ error: { code, message: expect.any(String) } });
      expect(res.headers.get('Cache-Control')).toBe('no-store');
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    }
    expect(JSON.stringify(failures[2][0].body)).not.toContain('hunter2');
    expect(Number(failures[2][0].headers.get('Retry-After'))).toBeGreaterThanOrEqual(1);
  });
});

describe('endpoint', () => {
  it('serves any other answer over the same list, and hides an unexpected error', async () => {
    const seen: unknown[] = [];
    const one = endpoint({
      source: from(async () => atlas),
      cache,
      parse: (params) => params.get('name') ?? '',
      answer: (items, name) => {
        if (name === 'crash') throw new Error('secret detail');
        const city = items.find((c) => c.name === name);
        if (!city) throw new ApiError(404, 'not_found', 'No such city');
        return city.people;
      },
      onError: (e) => seen.push(e),
    });
    expect((await call(one, 'city?name=Lyon')).body).toBe(520);
    expect((await call(one, 'city?name=Rome')).status).toBe(404);
    expect(seen).toEqual([]);
    const crash = await call(one, 'city?name=crash');
    expect([crash.status, crash.body.error.message]).toEqual([500, 'Something went wrong']);
    expect(seen).toHaveLength(1);
  });
});
