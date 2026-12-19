import { describe, expect, it } from 'vitest';
import { contributions, newestContribution, unseen } from './contributors.js';
import { DEMO_KNOWLEDGE } from '../../demo/demo-plugins.js';
import { parseRecord } from './lorekit.js';
import type { PluginRecord } from './plugins.js';

const rec = (key: string, contributors: string[] | undefined, updatedAt: number, layer: PluginRecord['layer'] = 'built-in'): PluginRecord => ({
  key, name: key, vendor: '', category: 'eq', layer, matches: [], updatedAt, preview: '', contributors,
});
const DAY = 86_400_000;
const RECORDS = [
  rec('plugins::v/a', ['first'], 5 * DAY),
  rec('plugins::v/b', ['first', 'second'], 6 * DAY),
  rec('plugins::v/c', ['second'], 7 * DAY),
  rec('plugins::v/f', ['first'], 8 * DAY),
  rec('user::plugins::v/d', ['first'], 9 * DAY, 'user'),
  rec('plugins::v/e', [], 10 * DAY),
  rec('plugins::v/g', undefined, 11 * DAY),
];

describe('contributor tags', () => {
  it('reads the contributor:: tags of a built-in row, in order, and none when there are none', () => {
    const entry = { id: '1', key: 'plugins::v/a', value: '# A', tags: ['plugin-knowledge', 'layer::built-in', 'contributor::first', 'contributor::second'] };
    expect(parseRecord(entry)?.contributors).toEqual(['first', 'second']);
    expect(parseRecord({ ...entry, tags: ['plugin-knowledge', 'layer::built-in'] })?.contributors).toEqual([]);
  });

  it('groups built-in records by contributor, most first, ignoring the user layer and uncredited records', () => {
    expect(contributions(RECORDS).map((c) => [c.login, c.records.map((r) => r.key)])).toEqual([
      ['first', ['plugins::v/f', 'plugins::v/b', 'plugins::v/a']],
      ['second', ['plugins::v/c', 'plugins::v/b']],
    ]);
  });

  it('breaks a tie on the login, so the order never changes between loads', () => {
    expect(contributions([rec('plugins::v/x', ['zed'], 1), rec('plugins::v/y', ['amy'], 2)]).map((c) => c.login)).toEqual(['amy', 'zed']);
  });

  it('reports only credited built-in records updated after the viewer last looked', () => {
    expect(unseen(RECORDS, 0).map((r) => r.key).sort()).toEqual(['plugins::v/a', 'plugins::v/b', 'plugins::v/c', 'plugins::v/f']);
    expect(unseen(RECORDS, 6 * DAY).map((r) => r.key).sort()).toEqual(['plugins::v/c', 'plugins::v/f']);
    expect(unseen(RECORDS, 8 * DAY)).toEqual([]);
    expect(newestContribution(RECORDS)).toBe(8 * DAY);
    expect(newestContribution([rec('plugins::v/e', [], 3)])).toBe(0);
  });

  it('credits contributors in the ?demo feed, so the demo shows the banner', () => {
    const found = contributions(DEMO_KNOWLEDGE.records);
    expect(found.length).toBeGreaterThanOrEqual(2);
    expect(unseen(DEMO_KNOWLEDGE.records, 0).length).toBeGreaterThan(3);
  });
});
