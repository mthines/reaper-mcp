/**
 * The shipped offline copy of the built-in knowledge layer must hold what the fallback promises.
 * Refresh it with `node scripts/snapshot-builtin-knowledge.mjs`.
 */
import { describe, it, expect } from 'vitest';
import snapshot from './builtin-knowledge.snapshot.json';
import { BUILTIN_SCOPE, BUILTIN_TAG } from './knowledge.js';

const MAX_AGE_DAYS = 120;

describe('builtin-knowledge.snapshot.json', () => {
  it('holds built-in plugin, lesson and influence records with a body, and no user:: key', () => {
    expect(snapshot.scope).toBe(BUILTIN_SCOPE);
    expect(snapshot.records.length).toBeGreaterThan(100);
    expect(snapshot.records.some((r) => r.key.startsWith('plugins::'))).toBe(true);
    expect(snapshot.records.some((r) => r.key.startsWith('mixing-lessons::'))).toBe(true);
    // offline, a style name still finds its profile
    expect(snapshot.records.some((r) => r.key === 'influences::metalcore/drums')).toBe(true);
    expect(snapshot.records.some((r) => r.key === 'influences::progressive-metal/drums')).toBe(true);
    expect(snapshot.records.some((r) => r.key === 'influences::jazz/drums')).toBe(true);
    expect(snapshot.records.some((r) => r.key === 'influences::pop/drums')).toBe(true);
    expect(snapshot.records.some((r) => r.key === 'influences::pop-soul/drums')).toBe(true);
    for (const r of snapshot.records) {
      expect(r.key).toMatch(/^(plugins|mixing-lessons|influences)::/);
      expect(r.tags).toContain(BUILTIN_TAG);
      expect(r.value.trim()).not.toBe('');
    }
    expect(new Set(snapshot.records.map((r) => r.key)).size).toBe(snapshot.records.length);
  });

  it(`was taken within the last ${MAX_AGE_DAYS} days`, () => {
    const ageDays = (Date.now() - new Date(snapshot.generatedAt).getTime()) / 86_400_000;
    expect(ageDays, 'run: node scripts/snapshot-builtin-knowledge.mjs').toBeLessThan(MAX_AGE_DAYS);
    expect(ageDays).toBeGreaterThan(-1);
  });
});
