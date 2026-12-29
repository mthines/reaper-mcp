import type { Collection } from '@reaper-mcp/collection-api';
import type { PluginRecord } from './record.js';

/** How the plugin records are searched, filtered and sorted. */
export const pluginCollection: Collection<PluginRecord> = {
  id: (r) => r.key,
  search: (r) => [r.name, r.vendor, r.category, r.style, ...r.matches],
  filters: {
    category: (r) => r.category,
    vendor: (r) => r.vendor,
    style: (r) => r.style,
    contributor: (r) => r.contributors,
    /** `true` for the records someone is thanked for */
    credited: (r) => String((r.contributors?.length ?? 0) > 0),
  },
  above: { updatedAfter: (r) => r.updatedAt },
  sorts: { name: (r) => r.name, vendor: (r) => r.vendor, preference: (r) => r.preference ?? 0, updated: (r) => r.updatedAt },
  defaultSort: 'name',
};

/** A record as a list shows it: everything but its notes, which are most of its size. */
export function summaryOf(record: PluginRecord): PluginRecord {
  const { preview: _preview, source: _source, ...summary } = record;
  return summary;
}

/** The least that tells which installed plugins are known, for every record at once: key, FX names, category, vendor, preference. */
export type PluginIndexRow = [key: string, matches: string[], category: string, vendor: string, preference: number | null];

export const toIndexRow = (r: PluginRecord): PluginIndexRow => [r.key, r.matches, r.category, r.vendor, r.preference ?? null];

/** An index row as a record. Its name is the key's until the record itself is loaded. */
export const fromIndexRow = ([key, matches, category, vendor, preference]: PluginIndexRow): PluginRecord => ({
  key,
  name: key.split('/').pop() ?? key,
  matches,
  category,
  vendor,
  preference: preference ?? undefined,
  layer: 'built-in',
  updatedAt: 0,
});
