import { load, save } from '../../lib/storage.js';
import type { PluginRecord } from './plugins.js';

/** localStorage: the newest credited record the viewer has looked at (its `updatedAt`, in ms) */
export const SEEN_KEY = 'mcp-bridge-plugins-seen';
/** localStorage: `0` once the viewer turned the banner off */
export const BANNER_KEY = 'mcp-bridge-plugins-banner';

export interface Contribution {
  login: string;
  records: PluginRecord[];
}

const credited = (r: PluginRecord) => r.layer === 'built-in' && (r.contributors?.length ?? 0) > 0;

/** Built-in records grouped by the GitHub login that added them, most first (ties by login); a record with two contributors is in both */
export function contributions(records: PluginRecord[]): Contribution[] {
  const by = new Map<string, PluginRecord[]>();
  for (const r of records.filter(credited)) for (const login of r.contributors ?? []) by.set(login, [...(by.get(login) ?? []), r]);
  return [...by]
    .map(([login, list]) => ({ login, records: list.sort((a, b) => b.updatedAt - a.updatedAt || a.key.localeCompare(b.key)) }))
    .sort((a, b) => b.records.length - a.records.length || a.login.localeCompare(b.login));
}

/** The credited records changed after the viewer last looked */
export const unseen = (records: PluginRecord[], seenThrough: number): PluginRecord[] => records.filter((r) => credited(r) && r.updatedAt > seenThrough);

export const newestContribution = (records: PluginRecord[]): number => records.filter(credited).reduce((newest, r) => Math.max(newest, r.updatedAt), 0);

export const loadSeen = (): number => Number(load(SEEN_KEY)) || 0;
export const saveSeen = (through: number): void => save(SEEN_KEY, String(through));
export const loadBannerOn = (): boolean => load(BANNER_KEY) !== '0';
export const saveBannerOn = (on: boolean): void => save(BANNER_KEY, on ? '1' : '0');
