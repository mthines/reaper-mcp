/**
 * The offline copy of the built-in knowledge layer (`builtin-knowledge.snapshot.json`, written by
 * `scripts/snapshot-builtin-knowledge.mjs`) that knowledge.ts falls back to when LoreKit does not answer.
 * `answerFromSnapshot` gives the same payload shape as LoreKit's `memory.list`, `memory.search` and
 * `memory.read`, so the tools treat both alike.
 */

export interface SnapshotRecord {
  key: string;
  tags: string[];
  updated_at?: string;
  value: string;
}

export interface Snapshot {
  generatedAt: string;
  scope: string;
  records: SnapshotRecord[];
}

const PREVIEW_CHARS = 200;
/** Words that say nothing about a record: matching them would return the whole layer. */
const STOP_WORDS = new Set(['a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'do', 'for', 'how', 'i', 'in', 'is', 'it', 'my', 'of', 'on', 'or', 'so', 'the', 'to', 'we', 'what', 'with']);

let loaded: Promise<Snapshot> | undefined;

/** Loads the snapshot on first use: it is ~2 MB, and most sessions never need it. */
export function loadSnapshot(): Promise<Snapshot> {
  loaded ??= import('./builtin-knowledge.snapshot.json')
    .then((module) => (module.default ?? module) as unknown as Snapshot)
    .catch((err: unknown) => {
      loaded = undefined;
      throw err;
    });
  return loaded;
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export function answerFromSnapshot(snapshot: Snapshot, tool: string, args: Record<string, unknown>): unknown {
  const { records } = snapshot;

  if (tool === 'memory.read') {
    const record = records.find((r) => r.key === args['key']);
    return record ? { value: record.value, updated_at: record.updated_at } : null;
  }

  const limit = typeof args['limit'] === 'number' ? args['limit'] : 50;
  const tags = stringList(args['tags']);

  if (tool === 'memory.search') {
    const terms = String(args['q'] ?? '').toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP_WORDS.has(t));
    // a term matches where a word starts, so "eq" finds "EQ" and "eq-bands" but not "sequence"
    const patterns = terms.map((t) => new RegExp(`(^|[^a-z0-9])${t}`));
    if (terms.length === 0) return { entries: [] };
    const phrase = new RegExp(`(^|[^a-z0-9])${terms.join('[^a-z0-9]+')}`);
    const entries = records
      .filter((r) => tags.every((t) => r.tags.includes(t)))
      .map((record) => {
        const text = `${record.key}\n${record.value}`.toLowerCase();
        // the query written out whole is the best match there is: it outranks any spread of single words
        const wholePhrase = phrase.test(text) ? patterns.length + 1 : 0;
        return { record, score: wholePhrase + patterns.filter((re) => re.test(text)).length };
      })
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((hit) => hit.record);
    return { entries };
  }

  const entries = records
    .filter((r) => tags.length === 0 || tags.some((t) => r.tags.includes(t)))
    .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
    .slice(0, limit)
    .map(({ key, tags: recordTags, updated_at, value }) => ({
      key,
      tags: recordTags,
      updated_at,
      preview: value.slice(0, PREVIEW_CHARS),
    }));
  return { entries };
}
