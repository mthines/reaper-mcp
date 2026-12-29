import { ApiError, cachedSource, collectionEndpoint, endpoint, type Stored } from '@reaper-mcp/collection-api';
import { pluginCollection, summaryOf, toIndexRow, type PluginRecord } from '@reaper-mcp/plugin-records';
import { LoreKitError, readRecord, readRecords, type LoreKitOptions } from './lorekit.js';

/** The part of Vercel's Runtime Cache used here: shared by a region's function instances and kept across deployments. */
export interface SharedCache {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, options: { ttl: number }): Promise<void>;
}

export interface PluginsApiOptions {
  lorekit: LoreKitOptions;
  shared: SharedCache;
  /** Lets a refresh finish after the answer is sent: reading all of LoreKit's pages takes about 25 seconds */
  background?(work: Promise<void>): void;
  log?(line: string): void;
  now?(): number;
}

const HOUR = 3600;
/** How often the records are read from LoreKit: 11 requests each time, whatever the traffic */
const TTL_MS = 6 * HOUR * 1000;
const RETRY_MS = 5 * 60 * 1000;
/** Kept well past the TTL, so an outage is bridged with the last list even by a new instance */
const SHARED_TTL = 7 * 24 * HOUR;
const CACHE = { browser: 5 * 60, cdn: 6 * HOUR };
/** The notes are ~4 MB together and one cache item holds 2 MB: split by key, one record's notes cost one small read */
const NOTE_SHARDS = 32;
// The version is the stored shape's: raise it when that changes
const LIST_KEY = 'plugins:v1:list';
const notesKey = (key: string) => {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return `plugins:v1:notes:${hash % NOTE_SHARDS}`;
};

/** /api/plugins (paged list), /api/plugins/index (every record's FX names) and /api/plugins/record (one, with its notes). */
export function createPluginsApi({ lorekit, shared, background, log = console.error, now }: PluginsApiOptions): (request: Request) => Promise<Response> {
  const onError = (error: unknown) => log(JSON.stringify({ event: 'plugins_api_failed', reason: error instanceof LoreKitError ? error.reason : 'internal' }));
  const cached = async <R>(use: () => Promise<R>): Promise<R | undefined> => {
    try {
      return await use();
    } catch {
      log(JSON.stringify({ event: 'plugins_api_failed', reason: 'shared_cache' }));
      return undefined;
    }
  };

  const shareNotes = async (records: PluginRecord[]) => {
    const shards = new Map<string, Record<string, string>>();
    for (const { key, preview = '' } of records) shards.set(notesKey(key), { ...shards.get(notesKey(key)), [key]: preview });
    await Promise.all([...shards].map(([key, notes]) => shared.set(key, notes, { ttl: SHARED_TTL })));
  };

  const source = cachedSource<PluginRecord>({
    ttlMs: TTL_MS,
    retryMs: RETRY_MS,
    background,
    now,
    onError,
    load: async () => {
      const records = await readRecords(lorekit);
      await cached(() => shareNotes(records));
      return records.map(summaryOf);
    },
    store: {
      read: () => cached(async () => (((await shared.get(LIST_KEY)) as Stored<PluginRecord> | null) ?? undefined)),
      write: async (list) => void (await cached(() => shared.set(LIST_KEY, list, { ttl: SHARED_TTL }))),
    },
  });

  const notesOf = async (key: string): Promise<string> => {
    const shard = (await cached(() => shared.get(notesKey(key)))) as Record<string, string> | null | undefined;
    if (shard && Object.hasOwn(shard, key)) return shard[key];
    try {
      return (await readRecord(lorekit, key))?.preview ?? '';
    } catch (error) {
      onError(error);
      throw new ApiError(503, 'unavailable', 'The notes are unavailable right now. Try again later.', { 'Retry-After': '60' });
    }
  };

  const shell = { source, cache: CACHE, onError };
  const views: Record<string, (request: Request) => Promise<Response>> = {
    list: collectionEndpoint({ ...shell, collection: pluginCollection, view: (r) => r }),
    index: endpoint({ ...shell, parse: (params) => only(params), answer: (items) => ({ records: items.map(toIndexRow) }) }),
    record: endpoint({
      ...shell,
      parse: (params) => {
        only(params, 'key');
        const key = params.get('key');
        if (!key) throw new ApiError(400, 'missing_parameter', 'key is required');
        return key;
      },
      answer: async (items, key) => {
        const summary = items.find((r) => r.key === key);
        if (!summary) throw new ApiError(404, 'not_found', 'There is no record with that key');
        return { ...summary, preview: await notesOf(key) };
      },
    }),
  };

  return (request) => {
    // Vercel's rewrite names the view in the query; the path does it everywhere else
    const url = new URL(request.url);
    const view = url.pathname.match(/\/plugins\/(index|record)$/)?.[1] ?? url.searchParams.get('view') ?? 'list';
    url.searchParams.delete('view');
    return (Object.hasOwn(views, view) ? views[view] : views.list)(new Request(url, { method: request.method, headers: request.headers }));
  };
}

function only(params: URLSearchParams, ...allowed: string[]): void {
  for (const name of params.keys()) {
    if (!allowed.includes(name)) throw new ApiError(400, 'unknown_parameter', `Unknown parameter: ${name.slice(0, 40)}`);
    if (params.getAll(name).length > 1) throw new ApiError(400, 'invalid_parameter', `${name} can be given once`);
  }
}
