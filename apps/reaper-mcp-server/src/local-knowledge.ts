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
const HEADER_LINE = new RegExp(`\\n${HEADER}[ \\t]*\\n`);
const KEY = /^plugins::[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/;
const FX_TAG = 'fx::';
const CATEGORY_TAG = 'category::';
const VENDOR_TAG = 'vendor::';
const PREVIEW_CHARS = 200;
const MAX_PROBLEMS = 10;
/** One record's limit, as for a contribution; a search stops adding full bodies at MAX_BODY_CHARS */
const MAX_VALUE_CHARS = 20_000;
const MAX_BODY_CHARS = 60_000;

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
  return { key, tags: [...new Set([...tags.filter((t) => !t.startsWith('layer::')), LOCAL_TAG])], value: cut(part.slice(end + 5).trim()) };
}

const cut = (value: string) => (value.length > MAX_VALUE_CHARS ? `${value.slice(0, MAX_VALUE_CHARS)}\n\n[cut: the record is over ${MAX_VALUE_CHARS} characters]` : value);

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
    const parts = `\n${text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')}\n`.split(HEADER_LINE).slice(1);
    if (!parts.length && file.toLowerCase() !== 'readme.md') problems.push(`${file}: holds no record (each starts with a "${HEADER}" line)`);
    for (const part of parts) {
      const parsed = parseRecord(part);
      if (typeof parsed === 'string') problems.push(`${file}: ${parsed}`);
      else if (records.has(parsed.key)) problems.push(`${file}: ${parsed.key} appears twice; the first one is used`);
      else records.set(parsed.key, parsed);
    }
  }
  return { records: [...records.values()], problems };
}

interface FxName {
  /** "JS", "VST3"…; empty for a short name without one */
  type: string;
  /** The words of the title, lowercase */
  words: string[];
  /** The maker in lowercase letters and digits; REAPER never shows one for a JSFX */
  vendor?: string;
}

const PREFIX = /^(VST3i?|VSTi?|AUi?|CLAPi?|LV2i?|DXi?|JS):\s*/i;
// Brackets REAPER adds that are not the maker: outputs, channels, architecture
const IO_TAG = /^(\d+\s*(->\s*\d+\s*)?(ch|out|in)|x86_64|x64|arm64|\d+\s*bit)$/i;

const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/** Split an FX name like the bridge page does: VST3 and CLAP show the maker first and then categories, VST2 and AU last. */
function parseName(name: string): FxName {
  const type = (name.match(PREFIX)?.[1] ?? '').toUpperCase().replace(/I$/, '');
  let title = name.replace(PREFIX, '').trim();
  const groups: string[] = [];
  if (type !== 'JS') {
    for (let m = title.match(/\s*\(([^()]*)\)$/); m?.index; m = title.match(/\s*\(([^()]*)\)$/)) {
      groups.unshift(m[1].trim());
      title = title.slice(0, m.index);
    }
  }
  const makers = groups.filter((g) => !IO_TAG.test(g));
  const vendor = type === 'VST' || type === 'AU' ? makers.at(-1) : makers[0];
  return { type, words: title.toLowerCase().split(/\s+/).filter(Boolean), vendor: vendor && squash(vendor) };
}

/** The names a record goes by: its `fx::` tags and its title, the latter also without the maker in front. */
function namesOf(record: LocalRecord): FxName[] {
  const maker = squash(record.tags.find((t) => t.startsWith(VENDOR_TAG))?.slice(VENDOR_TAG.length) ?? record.key.split(/::|\//)[1]);
  const title = parseName(record.value.match(/^#\s+(.+)$/m)?.[1] ?? '');
  const names = [...record.tags.filter((t) => t.startsWith(FX_TAG)).map((t) => parseName(t.slice(FX_TAG.length))), title];
  for (let n = 1; n < title.words.length; n++) {
    if (squash(title.words.slice(0, n).join('')) === maker) names.push({ ...title, words: title.words.slice(n) });
  }
  return names.filter((n) => n.words.length).map((n) => ({ ...n, vendor: n.vendor ?? maker }));
}

const sameMaker = (a?: string, b?: string) => !a || !b || a.startsWith(b) || b.startsWith(a);

/**
 * How well a record's names fit an FX name: 2 = that plugin, 1 = the name continues after the record's
 * ("CLA-2A" for "CLA-2A Mono"), 0 = another plugin, maker or version ("Pro-C" is not "Pro-C 3", "JS: Delay" is not "JS: Delay (Floaty)").
 */
function fit(names: FxName[], wanted: FxName): 0 | 1 | 2 {
  if (!wanted.words.length) return 0;
  const typed = names.filter((n) => n.type);
  if (wanted.type && typed.length && !typed.some((n) => (n.type === 'JS') === (wanted.type === 'JS'))) return 0;
  const candidates = names.filter((n) => sameMaker(n.vendor, wanted.vendor));
  if (candidates.some((n) => squash(n.words.join('')) === squash(wanted.words.join('')))) return 2;
  const continues = candidates.some((n) => n.words.length < wanted.words.length && n.words.every((w, i) => w === wanted.words[i]) && !/^(v?\d|\()/.test(wanted.words[n.words.length]));
  return continues ? 1 : 0;
}

/** Records with ANY of the tags. An `fx::` tag finds the plugin itself, or else the records its name continues. */
function withTags(records: LocalRecord[], tags: string[]): LocalRecord[] {
  const found = new Set<LocalRecord>();
  for (const tag of tags) {
    if (tag.startsWith(FX_TAG)) {
      const wanted = parseName(tag.slice(FX_TAG.length));
      const fits = records.map((r) => ({ r, f: fit(namesOf(r), wanted) }));
      const best = fits.some(({ f }) => f === 2) ? 2 : 1;
      for (const { r, f } of fits) if (f === best) found.add(r);
    } else {
      for (const r of records) if (r.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) found.add(r);
    }
  }
  return records.filter((r) => found.has(r));
}

/** 4 = the plugin asked for, 3 = its name continues, 2 = its name holds every word, 1 = the note mentions them all, 0 = no match. */
function score(record: LocalRecord, query: string): number {
  const f = fit(namesOf(record), parseName(query));
  if (f) return f + 2;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const name = [record.key, ...record.tags.filter((t) => t.startsWith(FX_TAG)), record.value.match(/^#\s+(.+)$/m)?.[1] ?? ''].join('\n').toLowerCase();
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
    : withTags(records, tags ?? []);
  let room = MAX_BODY_CHARS;
  const entries = found.slice(0, limit).map((r) => {
    const full = query !== undefined && r.value.length <= room;
    if (full) room -= r.value.length;
    return { key: r.key, tags: r.tags, ...(full ? { value: r.value } : { preview: preview(r.value) }) };
  });
  return withProblems({ total: found.length, count: entries.length, entries }, problems);
}

/** The user's own record for a built-in key, or undefined. */
export function getLocalKnowledge(key: string): { value: string; tags: string[] } | undefined {
  const record = readLocalKnowledge().records.find((r) => r.key === key);
  return record && { value: record.value, tags: record.tags };
}
