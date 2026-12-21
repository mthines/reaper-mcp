import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error plain .mjs build script
import { slimContributions, readContributors } from './snapshot-contributors.mjs';

const entry = (key: string, tags: string[], over: Record<string, unknown> = {}) => ({
  key,
  tags: ['plugin-knowledge', 'category::eq', 'layer::built-in', ...tags],
  value: `# ${key.split('/')[1]}\n\n**Vendor:** ${key.split('/')[0].replace('plugins::', '')}\n`,
  updated_at: '2026-12-19T10:00:00+00:00',
  ...over,
});

describe('contributor snapshot', () => {
  it('keeps the credited plugin records, with every login on them, and nothing else', () => {
    const rows = slimContributions([
      entry('plugins::acme/two', ['contributor::alice', 'contributor::bob']),
      entry('plugins::acme/none', []),
      entry('plugins::acme/one', ['contributor::alice']),
      { ...entry('mixing-lessons::x', ['contributor::alice']) },
      entry('plugins::acme/bad-date', ['contributor::alice'], { updated_at: 'never' }),
    ]);
    expect(rows.map((r: { key: string }) => r.key)).toEqual(['plugins::acme/one', 'plugins::acme/two']);
    expect(rows[1]).toEqual({ key: 'plugins::acme/two', name: 'two', vendor: 'acme', category: 'eq', updatedAt: Date.parse('2026-12-19T10:00:00+00:00'), contributors: ['alice', 'bob'] });
  });

  it('answers null with a warning, never an error, when LoreKit cannot be read or nothing is credited yet', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    expect(await readContributors({ list: async () => { throw new Error('LoreKit HTTP 503'); } })).toBeNull();
    expect(await readContributors({ list: async () => new Map([['plugins::acme/none', entry('plugins::acme/none', [])]]) })).toBeNull();
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it('answers the rows when records are credited', async () => {
    const rows = await readContributors({ list: async () => new Map([['plugins::acme/one', entry('plugins::acme/one', ['contributor::alice'])]]) });
    expect(rows).toHaveLength(1);
  });
});
