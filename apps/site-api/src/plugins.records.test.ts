import { fromIndexRow } from '@reaper-mcp/plugin-records';
import { expect, it } from 'vitest';
import { setUp } from './fake-lorekit.js';

it('lists every record’s key and FX names in the index, without notes', async () => {
  const { get } = setUp();
  const res = await get('/api/plugins/index');
  expect(res.status).toBe(200);
  expect(res.body.records).toHaveLength(237);
  expect(res.body.records[17]).toEqual(['plugins::acme/plug-017', ['Plug 017', 'VST3: Plug017 (Acme)'], 'eq', 'Acme', 17]);
  expect(res.text).not.toContain('turn it down');
  expect(fromIndexRow(res.body.records[17])).toMatchObject({ key: 'plugins::acme/plug-017', matches: ['Plug 017', 'VST3: Plug017 (Acme)'], vendor: 'Acme', layer: 'built-in' });
});

it('returns one record with its notes, and 404 for a key it does not have', async () => {
  const { get } = setUp();
  const res = await get('/api/plugins/record?key=plugins::acme/plug-101');
  expect(res.body).toMatchObject({ key: 'plugins::acme/plug-101', name: 'Plug 101', preview: '**Vendor:** Acme\n\nNotes of 101: turn it down.' });
  for (const key of ['plugins::acme/nope', 'user::plugins::acme/plug-101', '__proto__']) {
    const missing = await get(`/api/plugins/record?key=${key}`);
    expect([missing.status, missing.body.error.code]).toEqual([404, 'not_found']);
  }
});
