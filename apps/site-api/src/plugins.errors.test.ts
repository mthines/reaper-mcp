import { describe, expect, it } from 'vitest';
import { memoryCache, rows, setUp, type Reply } from './fake-lorekit.js';

const onSecondPage = (reply: () => Response | Promise<Response>): Reply => (q) => (q.get('cursor') ? reply() : undefined);
const failures: [string, string, Reply][] = [
  ['a refused token', 'token_refused', () => new Response('bad token lk_ro_secretToken', { status: 401 })],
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
      // Offered again within a minute, so a recovery shows
      expect(res.headers.get('Cache-Control')).toContain('s-maxage=60');
    }
  });
});

it('refuses to send a token that can write', async () => {
  const world = setUp({ lorekit: { api: 'https://lorekit.test/v1', token: 'lk_rw_oops', fetch: () => Promise.reject(new Error('must not be called')) } });
  expect((await world.get('/api/plugins')).status).toBe(503);
  expect(world.log).toEqual(['{"event":"plugins_api_failed","reason":"bad_token"}']);
});

it('answers 503 for the notes when neither the shared cache nor LoreKit has them', async () => {
  const world = setUp({ shared: memoryCache() });
  await world.get('/api/plugins');
  world.shared.get = () => Promise.reject(new Error('cache down'));
  world.reply = () => new Response('', { status: 500 });
  const res = await world.get('/api/plugins/record?key=plugins::acme/plug-001');
  expect([res.status, res.body.error.code, res.headers.get('Retry-After')]).toEqual([503, 'unavailable', '60']);
});
