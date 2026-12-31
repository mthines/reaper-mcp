import { describe, expect, it } from 'vitest';
import type { LoreKitEntry } from '@reaper-mcp/plugin-records';
import { setUp, TOKEN } from './fake-lorekit.js';

const entry = (key: string, tags = ['influence', 'layer::built-in']): LoreKitEntry => ({ id: key, key, value: `# ${key}`, tags, updated_at: '2026-01-02T00:00:00Z' });

describe('GET /api/plugins/influences', () => {
  it('returns each built-in profile with its pattern count, and no pattern text or user record', async () => {
    const { get, requests } = setUp({
      entries: [
        entry('influences::marlo/drums'),
        entry('influences::marlo/drums/fills'),
        entry('influences::marlo/drums/grooves'),
        entry('influences::low-tides/bass'),
        entry('user::influences::june/drums', ['influence', 'layer::user']),
        entry('influences::stray/drums', ['influence']),
      ],
    });
    const res = await get('/api/plugins/influences');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      records: [
        { key: 'influences::marlo/drums', value: '# influences::marlo/drums', tags: ['influence', 'layer::built-in'], updatedAt: Date.UTC(2026, 0, 2), patterns: 2 },
        { key: 'influences::low-tides/bass', value: '# influences::low-tides/bass', tags: ['influence', 'layer::built-in'], updatedAt: Date.UTC(2026, 0, 2), patterns: 0 },
      ],
    });
    expect([requests[0].query.get('tags'), requests[0].auth]).toEqual(['influence,layer::built-in', `Bearer ${TOKEN}`]);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('is an empty list, not an error, while there are none, and is read from LoreKit once', async () => {
    let clock = 1_000_000;
    const world = setUp({ entries: [], now: () => clock });
    for (let i = 0; i < 3; i++) expect((await world.get('/api/plugins?view=influences')).body).toEqual({ records: [] });
    expect((await world.instance()('/api/plugins/influences')).body).toEqual({ records: [] });
    expect(world.requests).toHaveLength(1);
    clock += 6 * 3_600_000;
    await world.get('/api/plugins/influences');
    expect(world.requests).toHaveLength(2);
  });

  it('refuses parameters and writes', async () => {
    const { get } = setUp({ entries: [] });
    expect((await get('/api/plugins/influences?q=x')).body.error.code).toBe('unknown_parameter');
    expect((await get('/api/plugins/influences', { method: 'POST' })).status).toBe(405);
  });

  it('answers 503 in the list’s error shape when LoreKit fails, without holding the plugin list back', async () => {
    const world = setUp({ reply: (query) => (query.get('key_prefix') === 'influences::' ? new Response(`bad ${TOKEN}`, { status: 500 }) : undefined) });
    const res = await world.get('/api/plugins/influences');
    expect([res.status, res.body]).toEqual([503, { error: { code: 'unavailable', message: 'The list is unavailable right now. Try again later.' } }]);
    expect(world.log).toEqual(['{"event":"plugins_api_failed","reason":"http_5xx"}']);
    expect((await world.instance()('/api/plugins')).status).toBe(200);
  });
});
