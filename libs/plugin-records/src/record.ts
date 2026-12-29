/** One plugin knowledge record from LoreKit (built-in layer or the user's own). */
export interface PluginRecord {
  /** LoreKit row id, for the deep link */
  id?: string;
  key: string;
  name: string;
  vendor: string;
  category: string;
  style?: string;
  /** 0-100: how strongly the skills prefer it within its category */
  preference?: number;
  layer: 'built-in' | 'user';
  /** FX names this record matches (the `fx::` tags) */
  matches: string[];
  /** Learned notes on the record (user layer) */
  notes?: number;
  updatedAt: number;
  /** GitHub logins credited for the record (the `contributor::` tags, built-in layer) */
  contributors?: string[];
  /** The full LoreKit row for the viewer's own records, for Contribute */
  source?: { value: string; tags: string[] };
  /** The record body as Markdown; absent on a record from a list, which leaves the notes out */
  preview?: string;
}

/** A row from GET /memories */
export interface LoreKitEntry {
  id: string;
  key: string;
  value?: string;
  tags?: string[];
  updated_at?: string;
}

const tagValue = (tags: string[], name: string) => tags.find((t) => t.startsWith(`${name}::`))?.slice(name.length + 2);

/** The body of one `## Heading` section, without the heading. */
function section(value: string, heading: RegExp): string | undefined {
  const lines = value.split('\n');
  const start = lines.findIndex((l) => /^##\s/.test(l) && heading.test(l));
  if (start < 0) return undefined;
  const end = lines.findIndex((l, i) => i > start && /^##?\s/.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
}

/** The record's Markdown without its title and the summary lines the drawer already shows as facts. */
export function recordBody(value: string): string {
  return value
    .replace(/^\s*#\s+.*\n?/, '')
    .split('\n')
    .filter((l) => !/^\s*\*\*(Category|Matches FX):\*\*/.test(l))
    .join('\n')
    .trim();
}

/** Turn a plugin-knowledge row into the record the Plugins view shows; null for anything else. */
export function parseRecord(entry: LoreKitEntry): PluginRecord | null {
  const tags = entry.tags ?? [];
  const user = entry.key.startsWith('user::plugins::');
  if (!user && !entry.key.startsWith('plugins::')) return null;
  if (!tags.includes('plugin-knowledge')) return null;
  if (!user && !tags.includes('layer::built-in')) return null;
  const value = entry.value ?? '';
  const preference = Number(tagValue(tags, 'preference'));
  const learned = section(value, /learned notes/i);
  return {
    id: entry.id,
    key: entry.key,
    name: value.match(/^#\s+(.+)$/m)?.[1].trim() ?? entry.key.split('/').pop() ?? entry.key,
    vendor: value.match(/\*\*Vendor:\*\*\s*([^·\n]+)/)?.[1].trim() ?? tagValue(tags, 'vendor') ?? '',
    category: tagValue(tags, 'category') ?? 'other',
    style: tagValue(tags, 'style'),
    preference: Number.isFinite(preference) ? preference : undefined,
    layer: user ? 'user' : 'built-in',
    matches: tags.filter((t) => t.startsWith('fx::')).map((t) => t.slice(4)),
    contributors: tags.filter((t) => t.startsWith('contributor::')).map((t) => t.slice('contributor::'.length)),
    notes: learned ? learned.split('\n').filter((l) => /^(-|\*)\s/.test(l)).length : undefined,
    updatedAt: entry.updated_at ? Date.parse(entry.updated_at) : 0,
    preview: recordBody(value),
    source: user ? { value, tags } : undefined,
  };
}
