import { describe, expect, it } from 'vitest';
import { row, rows, setUp, TOKEN } from './fake-lorekit.js';

describe('GET /api/plugins', () => {
  it('returns a page of summaries, the total and the next cursor', async () => {
    const { get } = setUp({ entries: [...rows(236), row(236, { credit: 'octocat' })] });
    const res = await get('/api/plugins?sort=-updated&limit=2');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      items: [
        { id: 'row-236', key: 'plugins::acme/plug-236', name: 'Plug 236', vendor: 'Acme', category: 'reverb', preference: 36, layer: 'built-in', matches: ['Plug 236', 'VST3: Plug236 (Acme)'], contributors: ['octocat'], updatedAt: Date.UTC(2026, 0, 1, 3, 56) },
        { id: 'row-235', key: 'plugins::acme/plug-235', name: 'Plug 235', vendor: 'Acme', category: 'eq', preference: 35, layer: 'built-in', matches: ['Plug 235', 'VST3: Plug235 (Acme)'], contributors: [], updatedAt: Date.UTC(2026, 0, 1, 3, 55) },
      ],
      total: 237,
      nextCursor: expect.any(String),
    });
    expect((await get('/api/plugins')).body.items).toHaveLength(50);
    expect((await get('/api/plugins?limit=100')).text).not.toContain('turn it down');
  });

  it('reaches all records page by page, searches and filters', async () => {
    const { get } = setUp({ entries: [...rows(237), row(500, { key: 'plugins::other/room', category: 'eq', credit: 'octocat' })] });
    const seen: string[] = [];
    for (let cursor: string | null = ''; cursor !== null; ) {
      const { body } = await get(`/api/plugins?limit=100${cursor && `&cursor=${cursor}`}`);
      seen.push(...body.items.map((r: { key: string }) => r.key));
      cursor = body.nextCursor;
    }
    expect([seen.length, new Set(seen).size]).toEqual([238, 238]);
    // By name, vendor or FX name
    expect((await get('/api/plugins?q=plug+017')).body.items.map((r: { name: string }) => r.name)).toEqual(['Plug 017']);
    expect((await get('/api/plugins?q=vst3:+plug017')).body.total).toBe(1);
    expect((await get('/api/plugins?category=reverb')).body.total).toBe(119);
    const credited = await get(`/api/plugins?credited=true&facet=contributor&updatedAfter=${Date.UTC(2026, 0, 1, 4)}`);
    expect(credited.body).toMatchObject({ total: 1, facets: { contributor: [{ value: 'octocat', count: 1 }] } });
    expect((await get('/api/plugins?contributor=octocat&category=reverb')).body.total).toBe(0);
  });

  it('lets no answer outlive the list it came from', async () => {
    let clock = 1_000_000;
    const { get } = setUp({ now: () => clock });
    await get('/api/plugins');
    clock += 2 * 3_600_000;
    for (const path of ['/api/plugins?credited=true', '/api/plugins/index', '/api/plugins/record?key=plugins::acme/plug-001']) {
      expect((await get(path)).headers.get('Cache-Control')).toBe('public, max-age=300, s-maxage=14400, stale-while-revalidate=60');
    }
  });

  it('reads LoreKit once for 200 different queries, with a read-only token it never shows', async () => {
    const { get, requests } = setUp();
    const answers = await Promise.all(Array.from({ length: 200 }, (_, n) => get(`/api/plugins?q=${n}&limit=${1 + (n % 100)}`)));
    expect(answers.every((a) => a.status === 200)).toBe(true);
    // 237 rows, 100 at a time
    expect(requests).toHaveLength(3);
    expect(new Set(requests.map((r) => r.auth))).toEqual(new Set([`Bearer ${TOKEN}`]));
    expect(answers.some((a) => a.text.includes('lk_ro_'))).toBe(false);
  });
});
