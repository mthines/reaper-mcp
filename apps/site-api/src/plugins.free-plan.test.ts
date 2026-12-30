import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { memoryCache, setUp } from './fake-lorekit.js';
import { LOAD_TIMEOUT_MS } from './lorekit.js';

const root = join(__dirname, '../../..');
const RECORD = '/api/plugins/record?key=plugins::acme/plug-101';

describe('a new function instance', () => {
  it('answers all three from the shared cache, without LoreKit', async () => {
    const world = setUp();
    await world.get('/api/plugins');
    world.requests.length = 0;
    for (const path of ['/api/plugins?q=101', '/api/plugins/index', RECORD]) expect((await world.instance()(path)).status).toBe(200);
    expect((await world.instance()(RECORD)).body.preview).toContain('Notes of 101');
    expect(world.requests).toEqual([]);
  });

  it('still answers when the shared cache is empty, evicts the notes, or fails', async () => {
    const evicted = setUp();
    await evicted.get('/api/plugins');
    for (const key of [...(evicted.shared as ReturnType<typeof memoryCache>).items.keys()]) if (key.includes('notes')) (evicted.shared as ReturnType<typeof memoryCache>).items.delete(key);
    evicted.requests.length = 0;
    expect((await evicted.instance()(RECORD)).body.preview).toContain('Notes of 101');
    // The one row it needs, not the whole layer
    expect(evicted.requests).toHaveLength(1);

    const down = () => Promise.reject(new Error('paused'));
    const failing = setUp({ shared: { get: down, set: down } });
    expect((await failing.get('/api/plugins')).body.total).toBe(237);
    expect((await failing.get(RECORD)).body.preview).toContain('Notes of 101');
  });

  it('reads a record from LoreKit once, however many ask, when the shared cache has lost its notes', async () => {
    const world = setUp();
    await world.get('/api/plugins');
    const { items } = world.shared as ReturnType<typeof memoryCache>;
    for (const key of [...items.keys()]) if (key.includes('notes')) items.delete(key);
    world.requests.length = 0;
    const get = world.instance();
    const answers = await Promise.all(Array.from({ length: 50 }, () => get(RECORD)));
    expect(answers.every((a) => a.body.preview.includes('Notes of 101'))).toBe(true);
    await get(RECORD);
    expect(world.requests).toHaveLength(1);
  });

  it('writes no item over the shared cache’s 2 MB, with notes as large as LoreKit takes', async () => {
    const shared = memoryCache();
    const entries = setUp().entries.map((e) => ({ ...e, value: `${e.value}\n${'x'.repeat(20_000)}` }));
    await setUp({ shared, entries }).get('/api/plugins');
    const sizes = [...shared.items.values()].map((v) => v.length);
    expect(sizes.length).toBeGreaterThan(20);
    expect(Math.max(...sizes)).toBeLessThan(2_000_000);
  });
});

describe('the deployment', () => {
  it('has one function, which every path reaches', async () => {
    expect(readdirSync(join(root, 'api'))).toEqual(['plugins.mjs']);
    const { rewrites } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as { rewrites: { source: string; destination: string }[] };
    expect(rewrites.filter((r) => r.source.startsWith('/api/'))).toEqual([{ source: '/api/plugins/:view(index|record|influences)', destination: '/api/plugins?view=:view' }]);
    // As the function sees a rewritten request
    const { get } = setUp();
    expect((await get('/api/plugins?view=index')).body.records).toHaveLength(237);
    expect((await get('/api/plugins?key=plugins::acme/plug-101&view=record')).body.name).toBe('Plug 101');
  });

  it('may run longer than the slowest whole read of LoreKit is given', async () => {
    const { functions } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as { functions: Record<string, { maxDuration: number }> };
    expect(functions['api/plugins.mjs'].maxDuration * 1000).toBeGreaterThan(LOAD_TIMEOUT_MS);
  });
});
