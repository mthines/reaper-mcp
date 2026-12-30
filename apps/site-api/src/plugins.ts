import { ApiError, cachedSource, collectionEndpoint, endpoint, retryTime, SourceUnavailableError, type Stored } from '@reaper-mcp/collection-api';
import { pluginCollection, summaryOf, toIndexRow, type PluginRecord } from '@reaper-mcp/plugin-records';
import { LoreKitError, readInfluences, readRecord, readRecords, type InfluenceProfile, type LoreKitOptions } from './lorekit.js';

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
/** Records an instance reads one at a time in an hour, when the shared cache has lost their notes: about two full reads */
const MAX_RECORD_READS = 20;
/** Kept well past the TTL, so an outage is bridged with the last list even by a new instance */
const SHARED_TTL = 7 * 24 * HOUR;
const CACHE = { browser: 5 * 60, cdn: 6 * HOUR };
/** The notes are ~4 MB together and one cache item holds 2 MB: split by key, one record's notes cost one small read */
const NOTE_SHARDS = 32;
// The version is the stored shape's: raise it when that changes
const LIST_KEY = 'plugins:v1:list';
const RETRY_KEY = 'plugins:v1:retry-at';
// Its own wait: the influences (a preview) can never hold the plugin list back
const INFLUENCES_KEY = 'influences:v1:list';
const INFLUENCES_RETRY_KEY = 'influences:v1:retry-at';
const notesKey = (key: string) => {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return `plugins:v1:notes:${hash % NOTE_SHARDS}`;
};

/**
 * /api/plugins (paged list), /api/plugins/index (every record's FX names), /api/plugins/record (one, with its notes)
 * and /api/plugins/influences (the built-in influence profiles).
 */
export function createPluginsApi({ lorekit, shared, background, log = console.error, now = Date.now }: PluginsApiOptions): (request: Request) => Promise<Response> {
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

  // Notes this instance has read, each good for as long as the list names the same version of its record
  const notes = new Map<string, { updatedAt: number; text: Promise<string>; until: number }>();
  let recordReads = { since: -Infinity, count: 0 };

  // One wait for all of LoreKit: the list and a record's notes are asked for with the same token
  let ownRetryAt = 0;
  const readRetryAt = async () => Math.max(ownRetryAt, ((await cached(() => shared.get(RETRY_KEY))) as number | null | undefined) ?? 0);
  const writeRetryAt = async (at: number) => {
    ownRetryAt = at;
    await cached(() => shared.set(RETRY_KEY, at, { ttl: SHARED_TTL }));
  };

  const source = cachedSource<PluginRecord>({
    ttlMs: TTL_MS,
    retryMs: RETRY_MS,
    background,
    now,
    onError,
    load: async () => {
      const records = await readRecords(lorekit);
      notes.clear();
      for (const { key, updatedAt, preview = '' } of records) notes.set(key, { updatedAt, text: Promise.resolve(preview), until: Infinity });
      await cached(() => shareNotes(records));
      return records.map(summaryOf);
    },
    store: {
      read: () => cached(async () => (((await shared.get(LIST_KEY)) as Stored<PluginRecord> | null) ?? undefined)),
      write: async (list) => void (await cached(() => shared.set(LIST_KEY, list, { ttl: SHARED_TTL }))),
      readRetryAt,
      writeRetryAt,
    },
  });

  const influences = cachedSource<InfluenceProfile>({
    ttlMs: TTL_MS,
    retryMs: RETRY_MS,
    background,
    now,
    onError,
    load: () => readInfluences(lorekit),
    store: {
      read: () => cached(async () => (((await shared.get(INFLUENCES_KEY)) as Stored<InfluenceProfile> | null) ?? undefined)),
      write: async (list) => void (await cached(() => shared.set(INFLUENCES_KEY, list, { ttl: SHARED_TTL }))),
      readRetryAt: async () => ((await cached(() => shared.get(INFLUENCES_RETRY_KEY))) as number | null | undefined) ?? 0,
      writeRetryAt: async (at) => void (await cached(() => shared.set(INFLUENCES_RETRY_KEY, at, { ttl: SHARED_TTL }))),
    },
  });

  const findNotes = async (key: string): Promise<string> => {
    const shard = (await cached(() => shared.get(notesKey(key)))) as Record<string, string> | null | undefined;
    if (shard && Object.hasOwn(shard, key)) return shard[key];
    const retryAt = await readRetryAt();
    if (now() < retryAt) throw new SourceUnavailableError(retryAt);
    if (now() - recordReads.since >= HOUR * 1000) recordReads = { since: now(), count: 0 };
    if (recordReads.count >= MAX_RECORD_READS) throw new SourceUnavailableError(recordReads.since + HOUR * 1000);
    recordReads.count++;
    const record = await readRecord(lorekit, key).catch(async (error) => {
      const next = retryTime(error, now(), RETRY_MS);
      onError(error);
      await writeRetryAt(next);
      throw new SourceUnavailableError(next);
    });
    if (!record) throw notFound();
    return record.preview ?? '';
  };

  /** However many ask, a record's notes are looked up once: without the shared cache, every miss would be a request to LoreKit */
  const notesOf = ({ key, updatedAt }: PluginRecord): Promise<string> => {
    const known = notes.get(key);
    if (known?.updatedAt === updatedAt && now() < known.until) return known.text;
    const entry = { updatedAt, text: findNotes(key), until: Infinity };
    notes.set(key, entry);
    // A record that is gone is remembered for a while; any other failure has its own wait
    entry.text.catch((error) => (entry.until = error instanceof ApiError ? now() + RETRY_MS : 0));
    return entry.text;
  };

  const shell = { source, cache: CACHE, onError, now };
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
        if (!summary) throw notFound();
        return { ...summary, preview: await notesOf(summary) };
      },
    }),
  };

  views.influences = endpoint({ ...shell, source: influences, parse: (params) => only(params), answer: (items) => ({ records: items }) });

  return (request) => {
    // Vercel's rewrite names the view in the query; the path does it everywhere else
    const url = new URL(request.url);
    const given = url.searchParams.getAll('view');
    const named = given.length === 1 && ['index', 'record', 'influences'].includes(given[0]) ? given[0] : undefined;
    // Any other `view` stays and is refused: ignored, each made-up value would be one more answer for the CDN to miss
    if (named) url.searchParams.delete('view');
    const view = url.pathname.match(/\/plugins\/(index|record|influences)$/)?.[1] ?? named ?? 'list';
    return views[view](new Request(url, { method: request.method, headers: request.headers }));
  };
}

const notFound = () => new ApiError(404, 'not_found', 'There is no record with that key');

function only(params: URLSearchParams, ...allowed: string[]): void {
  for (const name of params.keys()) {
    if (!allowed.includes(name)) throw new ApiError(400, 'unknown_parameter', `Unknown parameter: ${name.slice(0, 40)}`);
    if (params.getAll(name).length > 1) throw new ApiError(400, 'invalid_parameter', `${name} can be given once`);
  }
}
