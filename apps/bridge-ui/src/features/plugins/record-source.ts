import { parseQuery, queryCollection, type Page } from '@reaper-mcp/collection-api';
import { fromIndexRow, pluginCollection, type PluginIndexRow, type PluginRecord } from '@reaper-mcp/plugin-records';
import { RecordsHttpError, retryAfterDeadline } from './lorekit.js';

/** Where built-in records are read from: the hosted site's endpoint, or a fixed list (the demo and stories). */
export interface RecordSource {
  /** Tells the cached answers of two sources apart */
  id: string;
  /** One page of summaries. The parameters are the endpoint's: `q`, a filter, `sort`, `limit`, `cursor`, `facet` */
  page(params: Record<string, string>, signal?: AbortSignal): Promise<Page<PluginRecord>>;
  /** One record in full, notes included */
  record(key: string, signal?: AbortSignal): Promise<PluginRecord>;
}

/** One read of the site's records endpoint; `path` is what follows it. */
export async function fetchSite<T>(path: string, params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${__RECORDS_API__}${path}${query && `?${query}`}`, { signal });
  if (!res.ok) throw new RecordsHttpError(res.status, `the plugin list answered ${res.status}`, retryAfterDeadline(res.headers.get('Retry-After')));
  return (await res.json()) as T;
}

export const siteRecords: RecordSource = {
  id: 'site',
  page: (params, signal) => fetchSite('', params, signal),
  record: (key, signal) => fetchSite('/record', { key }, signal),
};

/** Every built-in record, with just enough to tell which installed plugins are known. The matching happens here: the installed ones are never sent. */
export async function fetchIndex(signal?: AbortSignal): Promise<PluginRecord[]> {
  const { records } = await fetchSite<{ records: PluginIndexRow[] }>('/index', {}, signal);
  return records.map(fromIndexRow);
}

let sources = 0;

/** The same reads over records the page already has. */
export function localRecords(records: PluginRecord[]): RecordSource {
  const builtIn = records.filter((r) => r.layer === 'built-in');
  return {
    id: `local-${sources++}`,
    page: async (params) => queryCollection(pluginCollection, builtIn, parseQuery(pluginCollection, new URLSearchParams(params))),
    record: async (key) => {
      const found = builtIn.find((r) => r.key === key);
      if (!found) throw new RecordsHttpError(404, 'the plugin list has no such record');
      return found;
    },
  };
}
