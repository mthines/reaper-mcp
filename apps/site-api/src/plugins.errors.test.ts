import { describe, expect, it } from 'vitest';
import { memoryCache, rows, setUp, TOKEN, type Reply } from './fake-lorekit.js';

const onSecondPage = (reply: () => Response | Promise<Response>): Reply => (q) => (q.get('cursor') ? reply() : undefined);
const failures: [string, string, Reply][] = [
  ['a refused token', 'token_refused', () => new Response(`bad token ${TOKEN}`, { status: 401 })],
  ['a rate limit', 'rate_limited', () => new Response('slow down', { status: 429, headers: { 'Retry-After': '1800' } })],
  ['a server error on a later page', 'http_5xx', onSecondPage(() => new Response('stack trace', { status: 500 }))],
  ['a dead connection on a later page', 'network', onSecondPage(() => Promise.reject(new TypeError('fetch failed')))],
  ['an answer that is not JSON', 'bad_response', () => new Response('<html>')],
  ['an answer without entries', 'bad_response', () => Response.json({ ok: true })],
  ['more pages without a cursor', 'incomplete', () => Response.json({ entries: rows(3), hasMore: true, nextCursor: null })],
  ['a cursor that does not advance', 'incomplete', () => Response.json({ entries: rows(3), hasMore: true, nextCursor: 'same' })],
  ['no records at all', 'incomplete', () => Response.json({ entries: [], hasMore: false })],
];

describe.each(failures)('%s', (_name, reason, reply) => {
  it('is a 503 when there is no earlier list', async () => {
    const { get, log } = setUp({ reply });
    const res = await get('/api/plugins');
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ error: { code: 'unavailable', message: 'The list is unavailable right now. Try again later.' } });
    const wait = Number(res.headers.get('Retry-After'));
    expect(wait).toBeGreaterThan(reason === 'rate_limited' ? 1700 : 0);
    expect(wait).toBeLessThanOrEqual(reason === 'rate_limited' ? 1800 : 300);
    expect(log.map((line) => JSON.parse(line))).toEqual([{ event: 'plugins_api_failed', reason }]);
  });

  it('keeps the last complete list, for a new instance too', async () => {
    let clock = 1_000_000;
    const world = setUp({ now: () => clock });
    await world.get('/api/plugins');
    clock += 7 * 3_600_000;
    world.reply = reply;
    for (const get of [world.get, world.instance()]) {
      const res = await get('/api/plugins');
      expect([res.status, res.body.total]).toEqual([200, 237]);
      // Reused until LoreKit is asked again, and no longer: a recovery shows then
      expect(res.headers.get('Cache-Control')).toContain(`s-maxage=${reason === 'rate_limited' ? 3600 : 300},`);
    }
  });
});

it('refuses to send a token that can write', async () => {
  const world = setUp({ lorekit: { api: 'https://lorekit.test/v1', token: 'lk_rw_oops', fetch: () => Promise.reject(new Error('must not be called')) } });
  expect((await world.get('/api/plugins')).status).toBe(503);
  expect(world.log).toEqual(['{"event":"plugins_api_failed","reason":"bad_token"}']);
});

/** An instance that has the list but no way to the notes other than LoreKit */
async function withoutNotes(now?: () => number) {
  const world = setUp({ shared: memoryCache(), now });
  await world.get('/api/plugins');
  const { items } = world.shared as ReturnType<typeof memoryCache>;
  for (const key of [...items.keys()]) if (key.includes('notes')) items.delete(key);
  world.requests.length = 0;
  return { world, get: world.instance() };
}

it('answers 503 for the notes when neither the shared cache nor LoreKit has them, and waits before asking again', async () => {
  const { world, get } = await withoutNotes();
  world.reply = () => new Response('', { status: 429, headers: { 'Retry-After': '43200' } });
  const res = await get('/api/plugins/record?key=plugins::acme/plug-001');
  expect([res.status, res.body.error.code]).toEqual([503, 'unavailable']);
  // A day's quota is asked about again within the hour
  expect(Number(res.headers.get('Retry-After'))).toBeGreaterThan(3500);
  expect(Number(res.headers.get('Retry-After'))).toBeLessThanOrEqual(3600);
  for (const slug of ['001', '002', '003']) expect((await get(`/api/plugins/record?key=plugins::acme/plug-${slug}`)).status).toBe(503);
  // Nor does another instance
  expect((await world.instance()('/api/plugins/record?key=plugins::acme/plug-004')).status).toBe(503);
  expect(world.requests).toHaveLength(1);
});

it('reads at most 20 records one by one in an hour, however many different ones are asked for', async () => {
  let clock = 1_000_000;
  const { world, get } = await withoutNotes(() => clock);
  const ask = (n: number) => get(`/api/plugins/record?key=plugins::acme/plug-${String(n).padStart(3, '0')}`);
  const statuses = [];
  for (let n = 0; n < 100; n++) statuses.push((await ask(n)).status);
  expect(statuses).toEqual([...Array(20).fill(200), ...Array(80).fill(503)]);
  expect(world.requests).toHaveLength(20);
  clock += 3_600_000;
  expect((await ask(99)).status).toBe(200);
});

it('answers 404, not empty notes, for a record LoreKit no longer has', async () => {
  let clock = 1_000_000;
  const { world, get } = await withoutNotes(() => clock);
  const entries = world.entries;
  world.entries = [];
  for (let i = 0; i < 3; i++) {
    const res = await get('/api/plugins/record?key=plugins::acme/plug-001');
    expect([res.status, res.headers.get('Cache-Control')]).toEqual([404, 'no-store']);
  }
  expect(world.requests).toHaveLength(1);

  // It may have been LoreKit's mistake
  world.entries = entries;
  clock += 5 * 60_000;
  expect((await get('/api/plugins/record?key=plugins::acme/plug-001')).status).toBe(200);
});

it('gives up on LoreKit pages that together take too long', async () => {
  let page = 0;
  // Never the same cursor, never the last page; each one is quick enough by itself
  const crawl = (async (_url: string, init: RequestInit) => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    init.signal?.throwIfAborted();
    return Response.json({ entries: rows(1), hasMore: true, nextCursor: String(++page) });
  }) as unknown as typeof fetch;
  const world = setUp({ lorekit: { api: 'https://lorekit.test/v1', token: 'lk_ro_x', fetch: crawl, loadTimeoutMs: 100 } });
  expect((await world.get('/api/plugins')).status).toBe(503);
  expect(world.log).toEqual(['{"event":"plugins_api_failed","reason":"timeout"}']);
});
