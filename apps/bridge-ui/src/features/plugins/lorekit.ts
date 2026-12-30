import { formatContribution, parseContribution, type ContributedRecord } from './plugin-contributions.mjs';
import type { InstalledFx, PluginRecord, PublishResult, UsedFx } from './plugins.js';
import { parseRecord, type LoreKitEntry } from '@reaper-mcp/plugin-records';

// The viewer's own plugin records, straight from LoreKit's REST API with their own read-only token (it allows
// browser origins; the /mcp endpoint the server uses does not). The built-in ones come from the site's cached
// endpoint instead (record-source.ts). Members of the reaper-mcp org can also publish their records into the
// built-in layer with an lk_rw_ token (publishRecord).

export const LOREKIT_SCOPE = 'project::reaper-mcp';
/** The LoreKit org that owns the built-in layer; LoreKit checks write membership on every publish */
export const BUILTIN_ORG = 'reaper-mcp';

/** LoreKit or the site answered, with a status that is not a success: the status is what the page reports, never the text. */
export class RecordsHttpError extends Error {
  constructor(readonly status: number, message: string, readonly retryAt?: number) {
    super(message);
    this.name = 'RecordsHttpError';
  }
}

// Keep server deadlines for this page's lifetime, even when a refresh replaces the hook's effects.
// Do not persist a personal token or share its deadline with another API or token.
const retryDeadlines = new Map<string, number>();
const retryKey = (api: string, token: string) => JSON.stringify([api, token]);

export function recordsRetryAt(api: string, token: string): number {
  const now = Date.now();
  for (const [key, at] of retryDeadlines) {
    if (at <= now) retryDeadlines.delete(key);
  }
  return retryDeadlines.get(retryKey(api, token)) ?? -Infinity;
}

/** When a Retry-After header says to come back, in ms; undefined for none or one that can't be read */
export function retryAfterDeadline(header: string | null): number | undefined {
  if (!header) return undefined;
  const now = Date.now();
  if (/^\d+$/.test(header)) {
    const at = now + Number(header) * 1_000;
    return Number.isSafeInteger(at) ? at : undefined;
  }
  // Date.parse also accepts invalid delays like "1.5". Check the HTTP date formats first.
  const gmt = /^(?:[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4}|[A-Za-z]+, \d{2}-[A-Za-z]{3}-\d{2}) \d{2}:\d{2}:\d{2} GMT$/;
  const asctime = /^[A-Za-z]{3} [A-Za-z]{3} [ \d]\d \d{2}:\d{2}:\d{2} \d{4}$/;
  const at = Date.parse(gmt.test(header) ? header : asctime.test(header) ? `${header} GMT` : '');
  return Number.isFinite(at) ? at : undefined;
}

/** The token owner's own records under one key prefix and tag, every page of them. */
export async function fetchUserEntries(api: string, token: string, keyPrefix: string, tag: string, signal?: AbortSignal): Promise<LoreKitEntry[]> {
  if (!token.startsWith('lk_ro_')) throw new Error('Use a read-only LoreKit token (lk_ro_…)');
  const entries: LoreKitEntry[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 20; page++) {
    const q = new URLSearchParams({
      scope: LOREKIT_SCOPE,
      key_prefix: keyPrefix,
      tags: tag,
      tags_mode: 'all',
      limit: '100',
    });
    if (cursor) q.set('cursor', cursor);
    const res = await fetch(`${api}/memories?${q}`, { headers: { Authorization: `Bearer ${token}`, 'X-LoreKit-Client': 'api' }, signal });
    if (!res.ok) {
      const retryAt = res.status === 429 ? retryAfterDeadline(res.headers.get('Retry-After')) : undefined;
      if (retryAt !== undefined && retryAt > Date.now() && retryAt > recordsRetryAt(api, token)) {
        retryDeadlines.set(retryKey(api, token), retryAt);
      }
      throw new RecordsHttpError(res.status, res.status === 401 || res.status === 403 ? 'LoreKit refused the token' : `LoreKit answered ${res.status}`, retryAt);
    }
    const body = (await res.json()) as { entries?: LoreKitEntry[]; hasMore?: boolean; nextCursor?: string | null };
    entries.push(...(body.entries ?? []));
    if (!body.hasMore || !body.nextCursor) break;
    cursor = body.nextCursor;
  }
  return entries;
}

/** The token owner's own plugin records. */
export async function fetchUserRecords(api: string, token: string, signal?: AbortSignal): Promise<PluginRecord[]> {
  const entries = await fetchUserEntries(api, token, 'user::plugins::', 'plugin-knowledge', signal);
  return entries.map(parseRecord).filter((r): r is PluginRecord => r?.layer === 'user');
}

/** The built-in record a `user::` record becomes, checked exactly like a contributed file. */
export function builtInRecord(record: PluginRecord): ContributedRecord {
  if (!record.source) throw new Error('Only your own records can be published');
  const { records, errors } = parseContribution(formatContribution([{ key: record.key, tags: record.source.tags, value: record.source.value }]));
  if (errors.length) throw new Error(errors.join(' '));
  return records[0];
}

async function errorMessage(res: Response): Promise<string> {
  if (res.status === 401) return 'LoreKit refused the token';
  if (res.status === 403) return `LoreKit refused the write: the token needs write access as a member of the ${BUILTIN_ORG} org`;
  try {
    const body = (await res.json()) as { error?: unknown; message?: unknown };
    const msg = typeof body.error === 'string' ? body.error : typeof body.message === 'string' ? body.message : '';
    if (msg) return `LoreKit answered ${res.status}: ${msg}`;
  } catch {
    // not JSON
  }
  return `LoreKit answered ${res.status}`;
}

/**
 * Write one of the viewer's records into the built-in layer (owned by the reaper-mcp org), then
 * optionally archive their `user::` copy, which would otherwise keep overriding it. Archiving is
 * soft (restorable in LoreKit) and only happens after the publish succeeded.
 */
export async function publishRecord(api: string, token: string, record: PluginRecord, { removeCopy }: { removeCopy: boolean }): Promise<PublishResult> {
  if (!token.startsWith('lk_rw_')) throw new Error('Publishing needs a read + write LoreKit token (lk_rw_…)');
  const built = builtInRecord(record);
  const headers = { Authorization: `Bearer ${token}`, 'X-LoreKit-Client': 'api' };
  const res = await fetch(`${api}/memories`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scope: LOREKIT_SCOPE,
      org: BUILTIN_ORG,
      key: built.key,
      value: built.value,
      tags: built.tags,
      source_agent: 'mcp-bridge',
      trigger: 'manual',
    }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  const body = (await res.json().catch(() => ({}))) as { notice?: unknown };
  // With an explicit org LoreKit refuses rather than falling back; a notice means it wrote somewhere else
  if (typeof body.notice === 'string' && body.notice) throw new Error(`LoreKit didn't write to the built-in layer: ${body.notice}`);

  if (!removeCopy) return { key: built.key, removedCopy: false };
  const q = new URLSearchParams({ scope: LOREKIT_SCOPE, key: record.key });
  try {
    const del = await fetch(`${api}/memories?${q}`, { method: 'DELETE', headers });
    if (!del.ok) return { key: built.key, removedCopy: false, warning: `Published, but your copy wasn't archived (${await errorMessage(del)})` };
  } catch (e) {
    return { key: built.key, removedCopy: false, warning: `Published, but your copy wasn't archived (${e instanceof Error ? e.message : String(e)})` };
  }
  return { key: built.key, removedCopy: true };
}

export type PublishOutcome = { record: PluginRecord; result: PublishResult } | { record: PluginRecord; error: string };

/**
 * Publish several records one after another (LoreKit sees one write at a time), carrying on past a failure so
 * one bad record doesn't hold back the rest. `onProgress` gets the number done so far.
 */
export async function publishAll(
  records: PluginRecord[],
  publish: (record: PluginRecord) => Promise<PublishResult>,
  onProgress?: (done: number) => void,
): Promise<PublishOutcome[]> {
  const outcomes: PublishOutcome[] = [];
  for (const record of records) {
    try {
      outcomes.push({ record, result: await publish(record) });
    } catch (e) {
      outcomes.push({ record, error: e instanceof Error ? e.message : String(e) });
    }
    onProgress?.(outcomes.length);
  }
  return outcomes;
}

/** The bridge's ExtState `installed` payload: `{ v, supported, fx: [{ n, t }] }`. */
export function parseInstalled(raw: unknown): { supported: boolean; fx: InstalledFx[] } | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as { supported?: unknown; fx?: unknown };
  const rows = Array.isArray(o.fx) ? o.fx : [];
  const fx = rows.flatMap((r) => (r && typeof r === 'object' && typeof (r as { n?: unknown }).n === 'string' ? [{ name: (r as { n: string }).n, type: String((r as { t?: unknown }).t ?? '') }] : []));
  return { supported: o.supported !== false, fx };
}

/** The bridge's ExtState `used` payload: `{ v, fx: [{ n, c }] }`, FX in the open project. */
export function parseUsed(raw: unknown): UsedFx[] | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { fx?: unknown }).fx)) return null;
  return ((raw as { fx: unknown[] }).fx).flatMap((r) => {
    const o = r as { n?: unknown; c?: unknown } | null;
    return o && typeof o.n === 'string' && typeof o.c === 'number' && o.c > 0 ? [{ name: o.n, count: o.c }] : [];
  });
}
