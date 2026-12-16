import { readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * Plugin records the user keeps on this computer: Markdown files in `~/.reaper-mcp/knowledge/`, in the format of
 * knowledge/contributions/ (a `<!-- lorekit-record` header with `key` and `tags`, then the record). Read-only, no
 * account, and never sent anywhere by this module. `list_builtin_knowledge` / `get_builtin_knowledge` return them
 * under `local`, beside the built-in layer. Without the folder nothing changes.
 */

export const LOCAL_TAG = 'layer::local';

const HEADER = '<!-- lorekit-record';
const KEY = /^plugins::[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/;
const FX_TAG = 'fx::';
const CATEGORY_TAG = 'category::';
const PREVIEW_CHARS = 200;
const MAX_PROBLEMS = 10;

export interface LocalRecord {
  key: string;
  tags: string[];
  value: string;
}

export interface LocalKnowledge {
  records: LocalRecord[];
  /** Records that were skipped and why, for the person who wrote the file */
  problems: string[];
}

export function localKnowledgeDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.REAPER_MCP_KNOWLEDGE_DIR || join(homedir(), '.reaper-mcp', 'knowledge');
}

/** One record after its header line; a string says why it can't be used. */
function parseRecord(part: string): LocalRecord | string {
  const end = part.indexOf('\n-->\n');
  if (end < 0) return 'header is not closed with "-->"';
  const head = part.slice(0, end);
  const key = head.match(/^key:\s*(.*)$/m)?.[1].trim() ?? '';
  if (!KEY.test(key)) return `key ${JSON.stringify(key.slice(0, 80))} must look like plugins::<vendor>/<plugin>`;
  let tags: unknown;
  try {
    tags = JSON.parse(head.match(/^tags:\s*(.*)$/m)?.[1] ?? '');
  } catch {
    tags = undefined;
  }
  if (!Array.isArray(tags) || !tags.every((t): t is string => typeof t === 'string')) return `${key}: tags must be a JSON array of strings`;
  return { key, tags: [...new Set([...tags.filter((t) => !t.startsWith('layer::')), LOCAL_TAG])], value: part.slice(end + 5).trim() };
}

/** Read every record in the folder. A broken record or file is skipped and named in `problems`; nothing throws. */
export function readLocalKnowledge(dir = localKnowledgeDir()): LocalKnowledge {
  const records = new Map<string, LocalRecord>();
  const problems: string[] = [];
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.md')).sort();
  } catch {
    return { records: [], problems };
  }
  for (const file of files) {
    let text: string;
    try {
      const path = join(dir, file);
      if (!statSync(path).isFile()) continue;
      text = readFileSync(path, 'utf-8');
    } catch (err) {
      problems.push(`${file}: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    const parts = `\n${text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')}\n`.split(`\n${HEADER}\n`).slice(1);
    for (const part of parts) {
      const parsed = parseRecord(part);
      if (typeof parsed === 'string') problems.push(`${file}: ${parsed}`);
      else if (records.has(parsed.key)) problems.push(`${file}: ${parsed.key} appears twice; the first one is used`);
      else records.set(parsed.key, parsed);
    }
  }
  return { records: [...records.values()], problems };
}

/** "VST3: CLA-2A Mono (Waves)" → "cla2amono": the name without format, vendor and spacing. */
function shortName(name: string): string {
  return name
    .replace(/^(VST3i?|VSTi?|AUi?|CLAPi?|LV2i?|DXi?|JS):\s*/i, '')
    .replace(/(\s*\([^()]*\))+\s*$/, '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
}

const namesOf = (r: LocalRecord) => [
  r.value.match(/^#\s+(.+)$/m)?.[1] ?? '',
  ...r.tags.filter((t) => t.startsWith(FX_TAG)).map((t) => t.slice(FX_TAG.length)),
];

function hasTag(record: LocalRecord, tag: string): boolean {
  if (tag.startsWith(FX_TAG)) {
    const wanted = shortName(tag.slice(FX_TAG.length));
    return wanted !== '' && namesOf(record).some((n) => shortName(n) === wanted);
  }
  return record.tags.some((t) => t.toLowerCase() === tag.toLowerCase());
}

/** 3 = the plugin asked for, 2 = its name holds every word, 1 = the note mentions them all, 0 = no match. */
function score(record: LocalRecord, query: string): number {
  const names = namesOf(record);
  const wanted = shortName(query);
  if (wanted && names.some((n) => shortName(n) === wanted)) return 3;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const name = [record.key, ...names].join('\n').toLowerCase();
  if (words.every((w) => name.includes(w))) return 2;
  const all = `${name}\n${record.tags.join('\n')}\n${record.value}`.toLowerCase();
  return words.every((w) => all.includes(w)) ? 1 : 0;
}

const preview = (value: string) => {
  const text = value.replace(/^#\s+.*\n?/, '').replace(/^#+\s+.*$/gm, '').replace(/\s+/g, ' ').trim();
  return text.length > PREVIEW_CHARS ? `${text.slice(0, PREVIEW_CHARS)}…` : text;
};

function withProblems<T extends object>(data: T, problems: string[]): T & { problems?: string[] } {
  if (!problems.length) return data;
  const more = problems.length - MAX_PROBLEMS;
  return { ...data, problems: [...problems.slice(0, MAX_PROBLEMS), ...(more > 0 ? [`… and ${more} more`] : [])] };
}

/**
 * The `local` part of a list or search; undefined when the folder holds no records. A list that nothing narrows
 * is summed up per category, since a collection can hold hundreds of records.
 */
export function listLocalKnowledge({ tags, query, limit }: { tags?: string[]; query?: string; limit: number }) {
  const { records, problems } = readLocalKnowledge();
  if (!records.length && !problems.length) return undefined;
  if (!query && !tags?.length) {
    const categories: Record<string, number> = {};
    for (const r of records) {
      const category = r.tags.find((t) => t.startsWith(CATEGORY_TAG))?.slice(CATEGORY_TAG.length) ?? 'other';
      categories[category] = (categories[category] ?? 0) + 1;
    }
    return withProblems({ total: records.length, categories, hint: 'Narrow with tags (category::…, fx::<FX name>) or query to see the records.' }, problems);
  }
  const found = query
    ? records.map((r) => ({ r, s: score(r, query) })).filter(({ s }) => s > 0).sort((a, b) => b.s - a.s).map(({ r }) => r)
    : records.filter((r) => tags?.some((t) => hasTag(r, t)));
  const entries = found.slice(0, limit).map((r) => ({ key: r.key, tags: r.tags, ...(query ? { value: r.value } : { preview: preview(r.value) }) }));
  return withProblems({ total: found.length, count: entries.length, entries }, problems);
}

/** The user's own record for a built-in key, or undefined. */
export function getLocalKnowledge(key: string): { value: string; tags: string[] } | undefined {
  const record = readLocalKnowledge().records.find((r) => r.key === key);
  return record && { value: record.value, tags: record.tags };
}
