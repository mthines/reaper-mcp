import { QueryCache, QueryClient, useInfiniteQuery, useQuery, type Query } from '@tanstack/react-query';
import type { PluginRecord } from '@reaper-mcp/plugin-records';
import { track } from '../../lib/analytics.js';
import { loadFailureReason } from './knowledge-failures.js';
import { RecordsHttpError } from './lorekit.js';
import { fetchIndex, siteRecords, type RecordSource } from './record-source.js';
import { useSettled } from '../../lib/useSettled.js';

// The page's one copy of the built-in records: answers live in this query cache, in memory only. The site's endpoint
// keeps them for hours and the browser's own HTTP cache covers a reload, so nothing is stored in localStorage.

const MINUTE = 60_000;
/** How long an answer is used before it is asked for again; the endpoint reads LoreKit no more often than this */
export const RECORDS_TTL_MS = 6 * 60 * MINUTE;
/** After a failure, how long before the page asks again on its own */
export const RECORDS_RETRY_MS = 30 * MINUTE;

/** Never past the TTL: a timer of more than 24 days fires at once */
const retryAfter = (error: unknown) => Math.min(RECORDS_TTL_MS, Math.max(RECORDS_RETRY_MS, error instanceof RecordsHttpError && error.retryAt ? error.retryAt - Date.now() : 0));
/** A failed query is always stale: without this, every return to the page would ask a struggling endpoint again */
export const mayAskAgain = ({ state }: { state: Pick<Query['state'], 'status' | 'error' | 'errorUpdatedAt'> }) => state.status !== 'error' || Date.now() - state.errorUpdatedAt >= retryAfter(state.error);

/** The query whose failure was reported, while that outage lasts, by kind of request (index, pages, record, news, credited, built-in influences; your own influences count per token) */
const reported = new Map<unknown, Query<unknown, unknown>>();
// A new token is a new outage: the old token's failed query stays cached and would silence it
const kindOf = (query: Query<unknown, unknown>) => (query.meta?.layer === 'user' ? query.queryHash : query.queryKey[2]);

// Hears of every request but the cancelled ones. An outage is one event per kind that fails, so a search nobody repeats can't
// hide a failing index; the whole site being down sends one for each kind asked for. Only the reported query's own success
// ends it: while a viewer types, searches that work can alternate with ones that fail
const queryCache: QueryCache = new QueryCache({
  onError: (error, query) => {
    // One dropped from the cache can't tell any more that the outage is over
    const known = reported.get(kindOf(query));
    if (known && queryCache.get(known.queryHash) === known) return;
    reported.set(kindOf(query), query);
    track({ name: 'knowledge_load_failed', layer: query.meta?.layer === 'user' ? 'user' : 'built-in', reason: loadFailureReason(error) });
  },
  onSuccess: (_data, query) => {
    if (reported.get(kindOf(query)) === query) reported.delete(kindOf(query));
  },
});

export const recordsClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      staleTime: RECORDS_TTL_MS,
      gcTime: RECORDS_TTL_MS,
      retry: false,
      // Offline is a failure to show, not a load to wait for in silence
      networkMode: 'always',
      refetchOnWindowFocus: mayAskAgain,
      refetchOnReconnect: mayAskAgain,
    },
  },
});

// Without a provider (the client belongs to this feature), nothing else makes it listen for the page being shown again
recordsClient.mount();

/** Keeps a page that stays open current, only while it is visible */
const keepCurrent = ({ state }: { state: Query['state'] }) => (state.status === 'error' ? retryAfter(state.error) : RECORDS_TTL_MS);

/** Every built-in record's key and FX names, to match the installed plugins with. */
export function useRecordIndex(enabled: boolean) {
  const { data, error } = useQuery({ queryKey: ['plugins', siteRecords.id, 'index'], queryFn: ({ signal }) => fetchIndex(signal), enabled, refetchInterval: keepCurrent }, recordsClient);
  return { records: data, error };
}

const PAGE_SIZE = '50';

/** The built-in records that match `q`, a page at a time. The first page waits for `enabled`. */
export function useRecordPages(source: RecordSource | undefined, q: string, enabled: boolean) {
  return useInfiniteQuery(
    {
      queryKey: ['plugins', source?.id, 'pages', q],
      queryFn: ({ pageParam, signal }) => (source as RecordSource).page({ ...(q && { q }), limit: PAGE_SIZE, ...(pageParam && { cursor: pageParam }) }, signal),
      initialPageParam: '',
      getNextPageParam: (last) => last.nextCursor,
      // Scrolling the end into view again enables it again, which would ask for a failed list each time
      enabled: (query) => enabled && source !== undefined && mayAskAgain(query),
      // Coming back to the window must not load every page again
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    recordsClient,
  );
}

/** Stepping through rows with the arrow keys loads the notes of the one stopped at */
const STEP_DELAY_MS = 200;

/** `record` with its notes, loaded when it came from a list. */
export function useFullRecord(source: RecordSource | undefined, record: PluginRecord | undefined) {
  const partial = record !== undefined && record.preview === undefined && source !== undefined;
  const key = record?.key ?? '';
  const waiting = useSettled(key, STEP_DELAY_MS) !== key;
  const { data, isError, isFetching, refetch } = useQuery({ queryKey: ['plugins', source?.id, 'record', key], queryFn: ({ signal }) => (source as RecordSource).record(key, signal), enabled: partial && !waiting }, recordsClient);
  return { record: partial && data ? data : record, loading: partial && !data && (isFetching || waiting), failed: partial && !data && isError && !isFetching, retry: () => void refetch() };
}

/** What contributors added after `since`: how many, whose (most first) and when the newest came. One small request, whatever the count. */
export function useNews(source: RecordSource, since: number, enabled: boolean) {
  const { data } = useQuery(
    {
      queryKey: ['plugins', source.id, 'news', since],
      queryFn: ({ signal }) => source.page({ credited: 'true', updatedAfter: String(since), sort: '-updated', limit: '1', facet: 'contributor' }, signal),
      enabled,
      refetchInterval: keepCurrent,
    },
    recordsClient,
  );
  return data && { total: data.total, contributors: data.facets?.contributor.map((c) => c.value) ?? [], newest: data.items[0]?.updatedAt ?? 0 };
}

async function allCredited(source: RecordSource, signal: AbortSignal): Promise<PluginRecord[]> {
  const records: PluginRecord[] = [];
  let cursor: string | null = '';
  while (cursor !== null) {
    const page = await source.page({ credited: 'true', sort: '-updated', limit: '100', ...(cursor && { cursor }) }, signal);
    records.push(...page.items);
    cursor = page.nextCursor;
  }
  return records;
}

/** Every record someone is thanked for: most of the list, so only for a viewer who opened it. A copy that ends before `newest` lacks what the news announced. */
export function useCredited(source: RecordSource, enabled: boolean, newest: number) {
  const { data, isError, isFetching, refetch } = useQuery(
    {
      queryKey: ['plugins', source.id, 'credited'],
      queryFn: ({ signal }) => allCredited(source, signal),
      enabled,
      // Told by its content (newest first), not by when it was fetched: the CDN can answer with an old list for a while
      staleTime: ({ state }) => ((state.data?.[0]?.updatedAt ?? 0) < newest ? 0 : RECORDS_TTL_MS),
      // One that is still behind is read again when the drawer is next opened, not on every return to the window
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    recordsClient,
  );
  return { records: data, failed: !data && isError && !isFetching, retry: () => void refetch() };
}
