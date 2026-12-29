import { expect, it } from 'vitest';
import { setUp } from './fake-lorekit.js';

const world = setUp();
const { body } = await world.get('/api/plugins?q=plug&limit=1');
const cursor = body.nextCursor as string;

it.each([
  ['/api/plugins?page=2', 'unknown_parameter'],
  ['/api/plugins?limit=0', 'invalid_limit'],
  ['/api/plugins?limit=101', 'invalid_limit'],
  ['/api/plugins?cursor=nonsense', 'invalid_cursor'],
  [`/api/plugins?q=other&cursor=${cursor}`, 'invalid_cursor'],
  ['/api/plugins/index?q=x', 'unknown_parameter'],
  ['/api/plugins?view=x1', 'unknown_parameter'],
  ['/api/plugins/index?view=x2', 'unknown_parameter'],
  ['/api/plugins?view=index&view=x3', 'invalid_parameter'],
  ['/api/plugins/record', 'missing_parameter'],
  ['/api/plugins/record?key=a&key=b', 'invalid_parameter'],
])('%s is refused before LoreKit is read', async (path, code) => {
  const fresh = setUp();
  const res = await fresh.get(path);
  expect(res.status).toBe(400);
  expect(res.body).toEqual({ error: { code, message: expect.any(String) } });
  expect(fresh.requests).toEqual([]);
});

it.each(['POST', 'PUT', 'DELETE'])('%s is not allowed', async (method) => {
  const fresh = setUp();
  const res = await fresh.get('/api/plugins', { method });
  expect([res.status, res.body.error.code, fresh.requests.length]).toEqual([405, 'method_not_allowed', 0]);
});

it('answers a browser’s preflight from any origin', async () => {
  const fresh = setUp();
  const res = await fresh.get('/api/plugins/record', { method: 'OPTIONS', headers: { Origin: 'http://localhost:8099' } });
  expect([res.status, res.headers.get('Access-Control-Allow-Origin'), fresh.requests.length]).toEqual([204, '*', 0]);
});

it('lets a page on another origin read when to ask again', async () => {
  const res = await setUp({ reply: () => new Response('', { status: 500 }) }).get('/api/plugins');
  expect(res.headers.has('Retry-After')).toBe(true);
  expect(res.headers.get('Access-Control-Expose-Headers')).toBe('Retry-After');
});
