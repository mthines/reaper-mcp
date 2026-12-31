import { z } from 'zod/v4';
import { SpanStatusCode, trace } from '@opentelemetry/api';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { noteLoggedFailure } from '../call-outcome.js';
import { emitLog } from '../telemetry.js';
import { answerFromSnapshot, loadSnapshot } from './builtin-knowledge-snapshot.js';

/**
 * Read-only access to the built-in mix knowledge (plugin records + mixing lessons)
 * curated in the `reaper-mcp` LoreKit org. TS-only: no bridge command.
 *
 * The token is a read-only (`lk_ro_`) token scoped to `project::reaper-mcp` and the
 * `reaper-mcp` org. It ships in the bundle on purpose — it is public. Scope it with
 * LoreKit's `orgs_only` tenancy ("Selected orgs only"), which hides its owner's
 * personal rows. Everything the org holds in that scope is public, archived records
 * included, and the scope is bound to the org: a write there without `org` goes to
 * the org unless its key matches a kept-personal prefix of the binding (`user::`),
 * was kept personal before, or `memory.write` passes `personal: true`.
 * `scripts/check-public-knowledge.mjs` fails when the token can read anything
 * outside the built-in layer (daily). Every row is
 * still filtered to the `layer::built-in` tag here, and a token without the `lk_ro_`
 * prefix is refused, so a misconfigured token can neither leak nor write.
 *
 * The user's own layer (`user::` keys) is read and written through their own LoreKit
 * connection (`memory.*` tools), not through this module.
 *
 * LoreKit is the source of truth, but the tools must not hang on it. A live call gives up after
 * 3 s; then the same call's earlier answer (stale) or the snapshot shipped in the package answers
 * instead, and the result says so. Three failures in a row open a circuit breaker: for 60 s the
 * tools answer from the snapshot at once, and the first success closes it. A timeout, network
 * failure, 429 or 5xx is a regression (span status ERROR); a 4xx is a refusal (WARN, status unset).
 */

export const LOREKIT_DEFAULT_URL = 'https://pqokxlhvnosogizsjztg.supabase.co/functions/v1/mcp';
/** Public read-only token, restricted to scope project::reaper-mcp and the reaper-mcp org. */
export const BUILTIN_LOREKIT_TOKEN = 'lk_ro_9YKX9WXJXZYKDQeRrG3bRt9XxYDn77Rj';
export const BUILTIN_SCOPE = 'project::reaper-mcp';
export const BUILTIN_TAG = 'layer::built-in';

const BUCKET_TAGS = { plugins: 'plugin-knowledge', lessons: 'loop::mixing-lessons', influences: 'influence' } as const;
const KEY_PREFIXES = { plugins: 'plugins::', lessons: 'mixing-lessons::', influences: 'influences::' } as const;
const CACHE_TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 3_000;
const BREAKER_THRESHOLD = 3;
const BREAKER_COOLDOWN_MS = 60_000;

/** Where an answer came from. `live`/`cache` are LoreKit's; `stale`/`snapshot` are the fallbacks. */
export type KnowledgeSource = 'live' | 'cache' | 'stale' | 'snapshot';
/** Why a live call failed, a closed set (it goes on the tool's span). */
export type KnowledgeFailure = 'timeout' | 'network' | 'rate_limited' | 'http_5xx' | 'http_4xx' | 'bad_response' | 'breaker_open';

export interface KnowledgeAnswer {
  data: unknown;
  source: KnowledgeSource;
  /** stale: when LoreKit gave the answer; snapshot: when the snapshot was taken */
  asOf?: string;
}

/** A live call that failed in a way the fallbacks cover (a LoreKit answer that is an error is not one). */
class LiveCallFailure extends Error {
  constructor(readonly kind: KnowledgeFailure) {
    super(`LoreKit ${kind}`);
  }
}

interface LoreKitEntry {
  scope?: string;
  key: string;
  value?: string;
  tags?: string[];
  updated_at?: string;
  value_bytes?: number;
  preview?: string;
}

export function resolveConfig(env: NodeJS.ProcessEnv = process.env): { url: string; token: string } {
  return {
    url: env.REAPER_MCP_LOREKIT_URL || LOREKIT_DEFAULT_URL,
    token: env.REAPER_MCP_LOREKIT_TOKEN ?? BUILTIN_LOREKIT_TOKEN,
  };
}

const cache = new Map<string, { expires: number; fetchedAt: number; data: unknown }>();
const breaker = { failures: 0, openUntil: 0 };
/** Live requests in flight, by call: parallel reads of one record share one request (and one failure). */
const inflight = new Map<string, Promise<unknown>>();
let requestSeq = 0;
/** The newest request that had started when the last counted failure came back. */
let countedThrough = 0;

export function clearKnowledgeCache(): void {
  cache.clear();
  inflight.clear();
  breaker.failures = 0;
  breaker.openUntil = 0;
  requestSeq = 0;
  countedThrough = 0;
}

/** One live LoreKit call over JSON-RPC: its parsed JSON payload, or a LiveCallFailure the fallbacks cover. */
async function liveCall(url: string, token: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: args } }),
        signal: controller.signal,
      });
    } catch {
      throw new LiveCallFailure(controller.signal.aborted ? 'timeout' : 'network');
    }
    if (res.status === 429) throw new LiveCallFailure('rate_limited');
    if (res.status >= 500) throw new LiveCallFailure('http_5xx');
    if (!res.ok) throw new LiveCallFailure('http_4xx');

    let body: {
      error?: { message?: string };
      result?: { isError?: boolean; content?: { type: string; text: string }[] };
    };
    try {
      body = (await res.json()) as typeof body;
    } catch {
      throw new LiveCallFailure(controller.signal.aborted ? 'timeout' : 'bad_response');
    }
    // LoreKit answered: what it says is not an outage, so it is never replaced by the snapshot
    if (body.error) throw new Error(`LoreKit: ${body.error.message ?? 'unknown error'}`);
    const text = body.result?.content?.[0]?.text ?? 'null';
    if (body.result?.isError) throw new Error(`LoreKit: ${text}`);
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new LiveCallFailure('bad_response');
    }
  } finally {
    clearTimeout(timer);
  }
}

/**
 * One live call, shared by every caller asking for the same thing at once. A failure counts toward the breaker
 * once per outage, not once per caller: a request that started before the last counted failure came back saw
 * that same outage, so reading three records in parallel through a 3 s hang is one failure, not three.
 */
function sharedLiveCall(cacheKey: string, url: string, token: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
  const running = inflight.get(cacheKey);
  if (running) return running;
  const seq = ++requestSeq;
  const request = liveCall(url, token, tool, args)
    .then(
      (data) => {
        cache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, fetchedAt: Date.now(), data });
        breaker.failures = 0;
        breaker.openUntil = 0;
        return data;
      },
      (err: unknown) => {
        // a refusal says nothing about LoreKit's health; the rest count toward opening the breaker
        if (err instanceof LiveCallFailure && err.kind !== 'http_4xx' && seq > countedThrough) {
          countedThrough = requestSeq;
          if (++breaker.failures >= BREAKER_THRESHOLD) breaker.openUntil = Date.now() + BREAKER_COOLDOWN_MS;
        }
        throw err;
      },
    )
    .finally(() => inflight.delete(cacheKey));
  inflight.set(cacheKey, request);
  return request;
}

/** Puts the answer's source, the breaker state and (when a live call failed) why on the tool's span and log. */
function report(source: KnowledgeSource, failure?: KnowledgeFailure): void {
  const span = trace.getActiveSpan();
  const breakerState = breaker.openUntil > Date.now() ? 'open' : 'closed';
  span?.setAttributes({
    'reaper.knowledge.source': source,
    'reaper.knowledge.breaker': breakerState,
    ...(failure ? { 'reaper.knowledge.failure': failure } : {}),
  });
  if (!failure) return;

  const regression = failure !== 'http_4xx';
  const message = `Built-in knowledge: LoreKit ${failure}, answered from ${source}`;
  // an answered tool call leaves its span status unset, so the outage is put on it here
  if (regression) span?.setStatus({ code: SpanStatusCode.ERROR, message });
  emitLog(regression ? 'error' : 'warn', message, { 'reaper.knowledge.failure': failure, 'reaper.knowledge.source': source });
  noteLoggedFailure(regression);
}

/**
 * Call one LoreKit MCP tool and return its parsed JSON payload with where it came from: LoreKit (`live`,
 * or `cache` within its 10 min), else, when LoreKit does not answer, the same call's earlier answer
 * (`stale`) or the shipped snapshot.
 */
export async function callLoreKit(tool: string, args: Record<string, unknown>): Promise<KnowledgeAnswer> {
  const { url, token } = resolveConfig();
  if (!token) {
    throw new Error('Built-in knowledge is not configured (no LoreKit read-only token). Set REAPER_MCP_LOREKIT_TOKEN or use your own LoreKit memory.');
  }
  if (!token.startsWith('lk_ro_')) {
    throw new Error('Refusing a LoreKit token that is not read-only (expected an lk_ro_ token).');
  }

  const cacheKey = JSON.stringify([url, tool, args]);
  const hit = cache.get(cacheKey);
  if (hit && hit.expires > Date.now()) {
    report('cache');
    return { data: hit.data, source: 'cache' };
  }

  let failure: KnowledgeFailure;
  if (breaker.openUntil > Date.now()) {
    failure = 'breaker_open';
  } else {
    try {
      const data = await sharedLiveCall(cacheKey, url, token, tool, args);
      report('live');
      return { data, source: 'live' };
    } catch (err) {
      if (!(err instanceof LiveCallFailure)) throw err;
      failure = err.kind;
    }
  }

  // read again: a parallel call may have refreshed the entry while this one waited
  const earlier = cache.get(cacheKey);
  if (earlier) {
    report('stale', failure);
    return { data: earlier.data, source: 'stale', asOf: new Date(earlier.fetchedAt).toISOString() };
  }
  let snapshot;
  try {
    snapshot = await loadSnapshot();
  } catch {
    report('snapshot', failure);
    throw new Error(`LoreKit did not answer (${failure}) and the built-in snapshot could not be loaded.`);
  }
  report('snapshot', failure);
  return { data: answerFromSnapshot(snapshot, tool, args), source: 'snapshot', asOf: snapshot.generatedAt };
}

function isBuiltIn(entry: LoreKitEntry): boolean {
  return Boolean(entry.tags?.includes(BUILTIN_TAG));
}

const DEFAULT_SEARCH_LIMIT = 5;

function isBuiltInKey(key: string): boolean {
  return Object.values(KEY_PREFIXES).some((prefix) => key.startsWith(prefix));
}

const UNKNOWN_RECORD_NOTE = 'LoreKit did not answer and the fallback has no record for this key. LoreKit may have it: the record is UNKNOWN, not missing. Do not bootstrap it; ask again when LoreKit answers.';

/** What an agent needs to know when LoreKit did not answer: where the records came from and how old they are. */
function provenance({ source, asOf }: KnowledgeAnswer) {
  if (source === 'stale') return { source, as_of: asOf, note: 'LoreKit did not answer; these are its earlier answer to the same request.' };
  if (source === 'snapshot') return { source, as_of: asOf, note: 'LoreKit did not answer; these are the built-in records shipped with this version of reaper-mcp.' };
  return {};
}

function ok(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function fail(err: unknown) {
  return { content: [{ type: 'text' as const, text: `Error: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
}

export function registerKnowledgeTools(server: McpServer): void {
  server.tool(
    'list_builtin_knowledge',
    'List the built-in (read-only, curated) knowledge: plugin records, mixing lessons and, with kind "influences", playing styles (metalcore). Without query: summaries (key, tags, preview) — filter plugins by tags such as "category::eq" or "fx::Pro-Q 3". With query: full-text search returning full bodies. Combine with the user\'s own LoreKit layer (user:: keys), which overrides these.',
    {
      kind: z.enum(['plugins', 'lessons', 'influences', 'all']).optional().describe('Which bucket. Default all: plugins and lessons. influences: the playing styles ("influences::<style>/<instrument>"), only for a request that names an artist or a style'),
      tags: z.array(z.string()).optional().describe('List mode: return rows having ANY of these tags (e.g. ["category::compressor"])'),
      query: z.string().optional().describe('Full-text search instead of a list (e.g. "drum bus attack")'),
      limit: z.coerce.number().int().min(1).max(100).optional().describe('Max results (default 50 for list, 100 for influences, 5 for search)'),
    },
    async ({ kind = 'all', tags, query, limit }) => {
      try {
        // influences are only for a request that asks for one: never part of the plugin and lesson listings
        const wantKey = (key: string) => kind === 'all' ? isBuiltInKey(key) && !key.startsWith(KEY_PREFIXES.influences) : key.startsWith(KEY_PREFIXES[kind]);
        let entries: LoreKitEntry[];
        let answer: KnowledgeAnswer;
        if (query) {
          const searchTags = kind === 'all' ? [BUILTIN_TAG] : [BUILTIN_TAG, BUCKET_TAGS[kind]];
          // influence rows left out here would use up the limit: over-fetch, then cut to what was asked
          const searchLimit = kind === 'all' ? 100 : (limit ?? DEFAULT_SEARCH_LIMIT);
          answer = await callLoreKit('memory.search', { q: query, scopes: [BUILTIN_SCOPE], tags: searchTags, limit: searchLimit });
          entries = (answer.data as { entries?: LoreKitEntry[] } | null)?.entries ?? [];
        } else {
          const listTags = tags?.length ? tags : kind === 'all' ? [BUCKET_TAGS.plugins, BUCKET_TAGS.lessons] : [BUCKET_TAGS[kind]];
          answer = await callLoreKit('memory.list', { scope: BUILTIN_SCOPE, tags: listTags, view: 'summary', limit: limit ?? (kind === 'influences' ? 100 : 50) });
          entries = (answer.data as { entries?: LoreKitEntry[] } | null)?.entries ?? [];
        }
        const rows = entries
          .filter(e => isBuiltIn(e) && wantKey(e.key))
          .slice(0, query ? (limit ?? DEFAULT_SEARCH_LIMIT) : undefined)
          .map(({ key, tags: t, value, preview, updated_at }) => ({ key, tags: t, ...(value !== undefined ? { value } : { preview }), updated_at }));
        return ok({ layer: 'built-in', scope: BUILTIN_SCOPE, ...provenance(answer), count: rows.length, entries: rows });
      } catch (err) {
        return fail(err);
      }
    },
  );

  server.tool(
    'get_builtin_knowledge',
    'Read one built-in (read-only) record by key: "plugins::<vendor>/<plugin>" (e.g. "plugins::fabfilter/pro-q-3"), "mixing-lessons::<slug>" or "influences::<style>/<instrument>" (e.g. "influences::metalcore/drums", plus its "/<type>" pattern records). Returns null when the built-in layer has no such record, but only when the result has no `source` field; with `source` "snapshot" or "stale" LoreKit did not answer, so a null means UNKNOWN (the record may exist) and must not be read as missing. The user\'s own "user::" record of the same name, if any, overrides it.',
    {
      key: z.string().describe('Built-in key, e.g. "plugins::fabfilter/pro-q-3"'),
    },
    async ({ key }) => {
      if (!isBuiltInKey(key)) {
        return fail(new Error('Key must start with "plugins::", "mixing-lessons::" or "influences::" (user:: keys live in your own LoreKit memory).'));
      }
      try {
        const answer = await callLoreKit('memory.read', { scope: BUILTIN_SCOPE, key });
        const data = answer.data as { value?: string; updated_at?: string } | null;
        const record = data?.value !== undefined ? { value: data.value, updated_at: data.updated_at } : null;
        // A null from an answer LoreKit did not give is unknown, not absent: the record may exist there.
        const unknown = record === null && (answer.source === 'snapshot' || answer.source === 'stale');
        return ok({
          layer: 'built-in',
          key,
          ...provenance(answer),
          ...(unknown ? { note: UNKNOWN_RECORD_NOTE } : {}),
          record,
        });
      } catch (err) {
        return fail(err);
      }
    },
  );
}
