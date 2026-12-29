import type { PluginRecord } from '@reaper-mcp/plugin-records';
import type { RecordSource } from './record-source.js';

export type { PluginRecord };

/** An FX as REAPER lists it, e.g. "VST3: Pro-Q 3 (FabFilter)". */
export interface InstalledFx {
  name: string;
  type: string;
}

export interface KnowledgeFeed {
  installed: InstalledFx[];
  /** What the installed plugins are matched with: every built-in record and the viewer's own. A built-in one may lack its notes and proper name */
  records: PluginRecord[];
  /** Where the built-in records are paged, searched and read in full */
  library?: RecordSource;
  /** Records published from this page: the library shows them only once its cached list is read again */
  published?: PluginRecord[];
  /** False when this REAPER can't enumerate its FX (needs 6.37+) */
  installedSupported?: boolean;
  /** Whether the viewer's own LoreKit records are included */
  userLayer?: 'off' | 'on' | 'error';
  /** Why something couldn't be loaded, shown above the list */
  problem?: string;
  /** FX in the open project and how many instances (track, master, input and take FX) */
  used?: UsedFx[];
  /** Write one of the viewer's records into the built-in layer; only with a publish token in Settings */
  publish?: (record: PluginRecord, options: { removeCopy: boolean }) => Promise<PublishResult>;
}

export interface PublishResult {
  /** The built-in key written, e.g. `plugins::fabfilter/pro-q-3` */
  key: string;
  /** Whether the viewer's `user::` copy was archived */
  removedCopy: boolean;
  /** Published, but something after it didn't work (e.g. archiving the copy) */
  warning?: string;
}

export interface UsedFx {
  name: string;
  count: number;
}

export type Coverage = 'learned' | 'built-in' | 'unknown';

export interface PluginRow {
  /** The preferred format (VST3, then CLAP, VST, AU …); its name goes into the Teach prompt */
  fx: InstalledFx;
  /** Every installed format of the plugin, preferred first ("VST3i: Vital", "CLAPi: Vital", …) */
  variants: InstalledFx[];
  /** Display name without the "VST3:" prefix and "(Vendor)" suffix */
  label: string;
  coverage: Coverage;
  /** The record the skills will use: the user's wins over the built-in one */
  record?: PluginRecord;
  /** The built-in record the user's record overrides, if any */
  shadows?: PluginRecord;
  /** Instances in the open project (0 when unused or unknown) */
  used: number;
  /** Who makes it: the record's vendor, else the "(Vendor)" suffix REAPER shows */
  creator: string;
}

const PREFIX = /^(VST3i?|VSTi?|AUi?|CLAPi?|LV2i?|DXi?|JS):\s*/i;
// Bracket tags REAPER adds that are neither a vendor nor part of the title: outputs, channels, architecture
const IO_TAG = /^(\d+\s*(->\s*\d+\s*)?(ch|out|in)|x86_64|x64|arm64|\d+\s*bit)$/i;

/**
 * Split a REAPER FX name into title and vendor. VST3/CLAP put the vendor first and then categories
 * ("VST3: Pro-C 2 (FabFilter) (Comp)"); VST2/AU put it last ("VST: Ozone 9 (x86_64) (iZotope)"). JSFX
 * titles keep their brackets ("JS: Channel mapper (18 out)") and have no vendor.
 */
export function parseFxName(name: string): { type: string; title: string; vendor?: string } {
  const type = (name.match(PREFIX)?.[1] ?? '').toUpperCase().replace(/I$/, '');
  let rest = name.replace(PREFIX, '').trim();
  if (type === 'JS' || type === '') return { type, title: rest };
  const groups: string[] = [];
  for (let m = rest.match(/\s*\(([^()]*)\)\s*$/); m && m.index !== undefined && m.index > 0; m = rest.match(/\s*\(([^()]*)\)\s*$/)) {
    groups.unshift(m[1].trim());
    rest = rest.slice(0, m.index);
  }
  const named = groups.map((g, i) => ({ g, i })).filter(({ g }) => !IO_TAG.test(g));
  const vendorFirst = type === 'VST3' || type === 'CLAP';
  const vendor = (vendorFirst ? named[0] : named[named.length - 1])?.i;
  // VST3/CLAP: everything after the vendor is a category; VST2/AU: groups before it are part of the title
  const kept = groups.filter((g, i) => i !== vendor && !IO_TAG.test(g) && !(vendorFirst && vendor !== undefined && i > vendor));
  return { type, title: [rest.trim(), ...kept.map((g) => `(${g})`)].join(' '), vendor: vendor === undefined ? undefined : groups[vendor] };
}

const norm = (s: string) =>
  parseFxName(s)
    .title.toLowerCase()
    .replace(/\s*\(mono\)/g, '')
    .replace(/[\s_-]+/g, '');

/** The format as REAPER writes it ("VST3i", "CLAP", "JS"); empty when the name has no prefix. */
export function fxFormat(name: string): string {
  return name.match(PREFIX)?.[1] ?? '';
}

export function fxLabel(name: string): string {
  return parseFxName(name).title;
}

/** One layer's records by the normalised FX names they match; the first record listed for a name wins. */
function byMatch(records: PluginRecord[], layer: PluginRecord['layer']): Map<string, PluginRecord> {
  const found = new Map<string, PluginRecord>();
  for (const r of records) {
    if (r.layer !== layer) continue;
    for (const m of r.matches) if (!found.has(norm(m))) found.set(norm(m), r);
  }
  return found;
}

/**
 * Who makes an FX, for grouping. REAPER appends "(Vendor)" only to VST/AU/CLAP names; a JSFX's trailing
 * brackets are part of its title ("Channel mapper (18 out)"), so scripts group as "JSFX".
 */
export function creatorOf(fx: InstalledFx, record?: PluginRecord): string {
  if (record?.vendor) return record.vendor;
  const parsed = parseFxName(fx.name);
  if ((parsed.type || fx.type.toUpperCase()) === 'JS') return 'JSFX';
  return parsed.vendor || 'Other';
}

const FORMAT_ORDER = ['VST3', 'CLAP', 'VST', 'AU', 'LV2', 'DX', 'JS'];
const formatRank = (fx: InstalledFx) => {
  const i = FORMAT_ORDER.indexOf(parseFxName(fx.name).type);
  return i < 0 ? FORMAT_ORDER.length : i;
};

// The same plugin in any format: title (spacing-tolerant) plus vendor
const pluginKey = (name: string) => `${norm(name)}\u0000${(parseFxName(name).vendor ?? '').toLowerCase()}`;

/** One plugin in every format it's installed in: the same title from the same vendor ("VST3i: Vital" + "CLAPi: Vital"). */
function byPlugin(installed: InstalledFx[]): InstalledFx[][] {
  const plugins = new Map<string, InstalledFx[]>();
  for (const fx of installed) {
    const key = pluginKey(fx.name);
    plugins.set(key, [...(plugins.get(key) ?? []), fx]);
  }
  return [...plugins.values()].map((variants) => [...variants].sort((a, b) => formatRank(a) - formatRank(b)));
}

/** Pair every installed plugin (all its formats in one row) with the record the mix skills would use for it. */
export function pluginCoverage(feed: KnowledgeFeed): PluginRow[] {
  const exact = new Map<string, number>();
  const loose = new Map<string, number>();
  for (const u of feed.used ?? []) {
    exact.set(u.name, (exact.get(u.name) ?? 0) + u.count);
    loose.set(pluginKey(u.name), (loose.get(pluginKey(u.name)) ?? 0) + u.count);
  }
  // Looked up, never scanned: thousands of plugins times a thousand records froze the page for seconds
  const users = byMatch(feed.records, 'user');
  const builtIns = byMatch(feed.records, 'built-in');
  return byPlugin(feed.installed).map((variants) => {
    const fx = variants[0];
    // Every format of a plugin has the same normalised name (pluginKey)
    const user = users.get(norm(fx.name));
    const builtIn = builtIns.get(norm(fx.name));
    const record = user ?? builtIn;
    const instances = variants.reduce((n, v) => n + (exact.get(v.name) ?? 0), 0);
    return {
      fx,
      variants,
      label: fxLabel(fx.name),
      coverage: user ? 'learned' : builtIn ? 'built-in' : 'unknown',
      record,
      shadows: user && builtIn ? builtIn : undefined,
      used: instances || loose.get(pluginKey(fx.name)) || 0,
      creator: creatorOf(fx, record),
    };
  });
}

/** Records for plugins that aren't installed here (kept, but listed apart). */
export function notInstalled(feed: KnowledgeFeed): PluginRecord[] {
  return feed.records.filter(elsewhere(feed));
}

/** Tells whether a record is for a plugin that isn't installed here; a built-in one the viewer's own overrides doesn't count. */
export function elsewhere(feed: KnowledgeFeed): (record: PluginRecord) => boolean {
  const installed = new Set(feed.installed.map((fx) => norm(fx.name)));
  const userKeys = new Set(feed.records.filter((r) => r.layer === 'user').map((r) => r.key));
  return (r) => !r.matches.some((m) => installed.has(norm(m))) && !(r.layer === 'built-in' && userKeys.has(`user::${r.key}`));
}

/** A record as a row of its own, for a plugin that isn't installed here: it is opened by its key, and has no formats. */
export function recordRow(record: PluginRecord): PluginRow {
  return { fx: { name: record.key, type: '' }, variants: [], label: record.name, coverage: record.layer === 'user' ? 'learned' : 'built-in', record, used: 0, creator: record.vendor };
}

const LOREKIT_SCOPE = 'project::reaper-mcp';

/** Deep link into the LoreKit app with the record open in its scope; none without a row id. */
export function lorekitUrl(record: PluginRecord): string | undefined {
  if (!record.id) return undefined;
  const q = new URLSearchParams({ scope: JSON.stringify(LOREKIT_SCOPE), memoryId: record.id });
  return `https://www.lorekit.io/lore?${q}`;
}

export interface CreatorGroup {
  creator: string;
  rows: PluginRow[];
  used: number;
}

/** Rows by creator: creators with plugins in the open project first, then A–Z, "Other" last. */
export function groupByCreator(rows: PluginRow[]): CreatorGroup[] {
  const groups = new Map<string, CreatorGroup>();
  for (const r of rows) {
    const key = r.creator.toLowerCase();
    const g = groups.get(key) ?? { creator: r.creator, rows: [], used: 0 };
    g.rows.push(r);
    if (r.used > 0) g.used += 1;
    groups.set(key, g);
  }
  const rank = (g: CreatorGroup) => (g.creator === 'Other' ? 1 : 0);
  return [...groups.values()].sort((a, b) => Number(b.used > 0) - Number(a.used > 0) || rank(a) - rank(b) || a.creator.localeCompare(b.creator));
}
