import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseQuery, queryCollection } from '@reaper-mcp/collection-api';
import { pluginCollection, type PluginRecord } from '@reaper-mcp/plugin-records';
// @ts-expect-error plain .mjs build config
import { RECORDS_API } from '../build-config.mjs';
// @ts-expect-error plain .mjs build script
import { readContributors } from './snapshot-contributors.mjs';

const record = (slug: string, contributors: string[]): PluginRecord => ({
  id: slug,
  key: `plugins::acme/${slug}`,
  name: slug.toUpperCase(),
  vendor: 'Acme',
  category: 'eq',
  layer: 'built-in',
  matches: [`VST3: ${slug}`],
  updatedAt: 1797673389261,
  contributors,
});

const requests: string[] = [];
/** The site's endpoint over `records`; `answer` replaces what it says to the request with that number. */
const site = (records: PluginRecord[], answer: Record<number, () => Response | Promise<Response>> = {}) =>
  vi.stubGlobal('fetch', async (input: string) => {
    requests.push(input);
    const replaced = answer[requests.length];
    if (replaced) return replaced();
    const url = new URL(input);
    if (url.origin + url.pathname !== RECORDS_API) throw new Error(`Unexpected request: ${input}`);
    return Response.json(queryCollection(pluginCollection, records, parseQuery(pluginCollection, url.searchParams)));
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  requests.length = 0;
});

describe('contributor snapshot', () => {
  it('reads every one of the endpoint’s pages, credited records only', async () => {
    const credited = Array.from({ length: 205 }, (_, i) => record(`p${String(i).padStart(3, '0')}`, ['alice']));
    site([...credited.reverse(), record('nobody', []), { ...record('two', ['alice', 'bob']), name: 'A Two' }]);
    const rows = await readContributors();
    expect(rows).toHaveLength(206);
    expect(rows.map((r: { key: string }) => r.key)).toEqual([...rows.map((r: { key: string }) => r.key)].sort());
    expect(rows.at(-1)).toEqual({ key: 'plugins::acme/two', name: 'A Two', vendor: 'Acme', category: 'eq', updatedAt: 1797673389261, contributors: ['alice', 'bob'] });
    expect(requests).toHaveLength(3);
  });

  it.each([
    ['answers an error on a later page', { 2: () => new Response('', { status: 503 }) }, '503'],
    ['cannot be reached', { 1: () => Promise.reject(new Error('offline')) }, 'offline'],
    ['answers something that is no list', { 1: () => Response.json({ hello: 1 }) }, 'could not read'],
  ])('answers null with a warning when the endpoint %s', async (_, answer, reason) => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    site(Array.from({ length: 150 }, (_, i) => record(`p${i}`, ['alice'])), answer);
    expect(await readContributors()).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(reason));
  });

  it('answers null with a warning when nobody is credited', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    site([record('nobody', [])]);
    expect(await readContributors()).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});
