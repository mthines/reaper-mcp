import { parseRecord, type LoreKitEntry, type PluginRecord } from '@reaper-mcp/plugin-records';

/** Why LoreKit gave no usable answer: a closed set, the only thing about a failure that is logged. */
export type LoreKitFailure = 'bad_token' | 'token_refused' | 'rate_limited' | 'http_4xx' | 'http_5xx' | 'timeout' | 'network' | 'bad_response' | 'incomplete';

export class LoreKitError extends Error {
  constructor(
    readonly reason: LoreKitFailure,
    readonly retryAt?: number,
  ) {
    super(`LoreKit: ${reason}`);
    this.name = 'LoreKitError';
  }
}

export interface LoreKitOptions {
  api: string;
  token: string;
  fetch?: typeof fetch;
  loadTimeoutMs?: number;
}

const SCOPE = 'project::reaper-mcp';
const PAGE_SIZE = 100;
/** Far above any real count: a guard against a cursor that never ends */
const MAX_PAGES = 200;
const TIMEOUT_MS = 20_000;
/** For all pages together. Under the function's `maxDuration` (vercel.json): a read that is cut off there reports nothing and is tried again at once */
export const LOAD_TIMEOUT_MS = 100_000;

const PLUGIN_TAGS = 'plugin-knowledge,layer::built-in';

/** Every row under `prefix` with `tags`, or an error: never a part of them. */
async function readAll(options: LoreKitOptions, prefix: string, tags: string): Promise<LoreKitEntry[]> {
  const entries: LoreKitEntry[] = [];
  const cursors = new Set<string>();
  const deadline = AbortSignal.timeout(options.loadTimeoutMs ?? LOAD_TIMEOUT_MS);
  let cursor: string | undefined;
  do {
    const page = await readPage(options, prefix, tags, cursor, deadline);
    entries.push(...page.entries);
    if (page.next !== undefined && cursors.has(page.next)) throw new LoreKitError('incomplete');
    cursor = page.next;
    if (cursor !== undefined) cursors.add(cursor);
    if (cursors.size >= MAX_PAGES) throw new LoreKitError('incomplete');
  } while (cursor !== undefined);
  return entries;
}

const pluginRecords = (entries: LoreKitEntry[]) => entries.map(parseRecord).filter((r): r is PluginRecord => r?.layer === 'built-in');

/** Every built-in plugin record, or an error: never a part of them. */
export async function readRecords(options: LoreKitOptions): Promise<PluginRecord[]> {
  const records = new Map(pluginRecords(await readAll(options, 'plugins::', PLUGIN_TAGS)).map((r) => [r.key, r]));
  // An empty layer is a degraded answer, not one to keep
  if (records.size === 0) throw new LoreKitError('incomplete');
  return [...records.values()];
}

/** One built-in record by its key. */
export async function readRecord(options: LoreKitOptions, key: string): Promise<PluginRecord | undefined> {
  return pluginRecords((await readPage(options, key, PLUGIN_TAGS)).entries).find((r) => r.key === key);
}

/** A built-in influence profile; its pattern records are only counted */
export interface InfluenceProfile {
  key: string;
  value: string;
  tags: string[];
  updatedAt: number;
  patterns: number;
}

/** `influences::<artist>/<instrument>`, not its `…/<type>` pattern records */
const PROFILE_KEY = /^influences::[^/]+\/[^/]+$/;

/** Every built-in influence profile; none yet is an answer, not a failure. */
export async function readInfluences(options: LoreKitOptions): Promise<InfluenceProfile[]> {
  const rows = (await readAll(options, 'influences::', 'influence,layer::built-in')).filter((e) => e.key.startsWith('influences::') && e.tags?.includes('layer::built-in'));
  const byKey = new Map(rows.map((e) => [e.key, e]));
  const keys = [...byKey.keys()];
  return [...byKey.values()]
    .filter((e) => PROFILE_KEY.test(e.key))
    .map((e) => ({ key: e.key, value: e.value ?? '', tags: e.tags ?? [], updatedAt: e.updated_at ? Date.parse(e.updated_at) : 0, patterns: keys.filter((k) => k.startsWith(`${e.key}/`)).length }));
}

async function readPage({ api, token, fetch: send = fetch }: LoreKitOptions, prefix: string, tags: string, cursor?: string, deadline?: AbortSignal): Promise<{ entries: LoreKitEntry[]; next?: string }> {
  if (!token.startsWith('lk_ro_')) throw new LoreKitError('bad_token');
  const query = new URLSearchParams({ scope: SCOPE, key_prefix: prefix, tags, tags_mode: 'all', limit: String(PAGE_SIZE) });
  if (cursor !== undefined) query.set('cursor', cursor);
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let body: { entries?: unknown; hasMore?: unknown; nextCursor?: unknown };
  try {
    const res = await send(`${api}/memories?${query}`, { headers: { Authorization: `Bearer ${token}`, 'X-LoreKit-Client': 'api' }, signal: deadline ? AbortSignal.any([deadline, timeout]) : timeout });
    if (!res.ok) throw httpError(res);
    body = await res.json();
  } catch (error) {
    if (error instanceof LoreKitError) throw error;
    if (error instanceof SyntaxError) throw new LoreKitError('bad_response');
    throw new LoreKitError((error as Error | null)?.name === 'TimeoutError' ? 'timeout' : 'network');
  }
  if (!Array.isArray(body?.entries)) throw new LoreKitError('bad_response');
  if (body.hasMore && (typeof body.nextCursor !== 'string' || body.nextCursor === '')) throw new LoreKitError('incomplete');
  return { entries: body.entries as LoreKitEntry[], next: body.hasMore ? (body.nextCursor as string) : undefined };
}

function httpError({ status, headers }: Response): LoreKitError {
  if (status === 401 || status === 403) return new LoreKitError('token_refused');
  if (status !== 429) return new LoreKitError(status >= 500 ? 'http_5xx' : 'http_4xx');
  const seconds = Number(headers.get('Retry-After') ?? NaN);
  return new LoreKitError('rate_limited', Number.isFinite(seconds) ? Date.now() + seconds * 1000 : undefined);
}
