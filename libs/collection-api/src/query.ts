import { badRequest } from './errors.js';

/** How one kind of item is searched, filtered, sorted and paged. Everything else is shared. */
export interface Collection<T> {
  /** Unique and stable: it breaks ties in the sort and marks where a page ended */
  id(item: T): string;
  /** The texts `q` is looked up in */
  search(item: T): readonly (string | undefined)[];
  /** Query parameters that keep items holding one of the given values (`?category=eq&category=reverb`) */
  filters?: Record<string, (item: T) => string | readonly string[] | undefined>;
  /** Query parameters that keep items whose number is above the given one (`?updatedAfter=1766966400000`) */
  above?: Record<string, (item: T) => number>;
  /** `?sort=name`, or `?sort=-name` for the reverse */
  sorts: Record<string, (item: T) => string | number>;
  defaultSort: string;
  defaultLimit?: number;
  maxLimit?: number;
}

export interface CollectionQuery {
  /** Lower-cased words that must all occur */
  words: string[];
  filters: Record<string, string[]>;
  above: Record<string, number>;
  sort: string;
  descending: boolean;
  limit: number;
  /** Filter names to count the matching items by */
  facets: string[];
  after?: Position;
}

export interface Page<R> {
  items: R[];
  /** Matching items on all pages */
  total: number;
  /** Pass as `cursor` for the next page; null on the last one */
  nextCursor: string | null;
  /** Matching items per value of each requested `facet`, most first */
  facets?: Record<string, { value: string; count: number }[]>;
}

type Position = [value: string | number, id: string];

const RESERVED = ['q', 'sort', 'limit', 'cursor', 'facet'];
const MAX_TEXT = 200;

/** Case and accents don't matter in a search or a sort */
const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

const compare = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0);

const sortKey = <T>(collection: Collection<T>, sort: string, item: T) => {
  const value = collection.sorts[sort](item);
  return typeof value === 'string' ? fold(value) : value;
};

const own = (record: object | undefined, name: string) => record !== undefined && Object.hasOwn(record, name);

/** The query in `params`, or a 400 `ApiError` that names the parameter that is wrong. */
export function parseQuery<T>(collection: Collection<T>, params: URLSearchParams): CollectionQuery {
  const filters: Record<string, string[]> = {};
  const above: Record<string, number> = {};
  for (const name of new Set(params.keys())) {
    const values = params.getAll(name);
    if (values.some((v) => v.length > MAX_TEXT && name !== 'cursor')) throw badRequest('invalid_parameter', `${name} is longer than ${MAX_TEXT} characters`);
    if (own(collection.filters, name)) filters[name] = [...new Set(values)].sort();
    else if (name === 'facet') continue;
    else if (values.length > 1) throw badRequest('invalid_parameter', `${name} can be given once`);
    else if (own(collection.above, name)) {
      above[name] = Number(values[0]);
      if (values[0].trim() === '' || !Number.isFinite(above[name])) throw badRequest('invalid_parameter', `${name} must be a number`);
    } else if (!RESERVED.includes(name)) throw badRequest('unknown_parameter', `Unknown parameter: ${name.slice(0, 40)}`);
  }

  const sortParam = params.get('sort') ?? collection.defaultSort;
  const descending = sortParam.startsWith('-');
  const sort = descending ? sortParam.slice(1) : sortParam;
  if (!own(collection.sorts, sort)) throw badRequest('invalid_sort', `sort must be one of ${Object.keys(collection.sorts).join(', ')}, with a leading - to reverse it`);

  const maxLimit = collection.maxLimit ?? 100;
  const limitParam = params.get('limit');
  const limit = limitParam === null ? (collection.defaultLimit ?? 50) : /^\d{1,6}$/.test(limitParam) ? Number(limitParam) : 0;
  if (limit < 1 || limit > maxLimit) throw badRequest('invalid_limit', `limit must be a whole number from 1 to ${maxLimit}`);

  const facets = [...new Set(params.getAll('facet'))];
  if (facets.some((f) => !own(collection.filters, f))) throw badRequest('invalid_facet', `facet must be one of ${Object.keys(collection.filters ?? {}).join(', ')}`);

  const words = fold(params.get('q') ?? '').split(/\s+/).filter(Boolean);
  const query: CollectionQuery = { words, filters, above, sort, descending, limit, facets };
  const cursor = params.get('cursor');
  if (cursor !== null) query.after = readCursor(cursor, query);
  return query;
}

/** One page of the items that match, in order. The next page starts after the last item's place, so items added or removed in between shift nothing. */
export function queryCollection<T>(collection: Collection<T>, items: readonly T[], query: CollectionQuery): Page<T> {
  const matching = items.filter((item) => matches(collection, item, query));
  const direction = query.descending ? -1 : 1;
  const order = (a: Position, b: Position) => direction * compare(a[0], b[0]) || compare(a[1], b[1]);
  const placed = matching.map((item) => ({ item, at: [sortKey(collection, query.sort, item), collection.id(item)] as Position }));
  const { after } = query;
  const rest = (after ? placed.filter((p) => order(p.at, after) > 0) : placed).sort((a, b) => order(a.at, b.at));
  const page = rest.slice(0, query.limit);
  return {
    items: page.map((p) => p.item),
    total: matching.length,
    nextCursor: rest.length > page.length ? writeCursor(page[page.length - 1].at, query) : null,
    ...(query.facets.length ? { facets: Object.fromEntries(query.facets.map((name) => [name, countBy(collection, name, matching)])) } : {}),
  };
}

const valuesOf = <T>(collection: Collection<T>, name: string, item: T): readonly string[] => {
  const value = collection.filters?.[name](item);
  return value === undefined ? [] : typeof value === 'string' ? [value] : value;
};

function matches<T>(collection: Collection<T>, item: T, query: CollectionQuery): boolean {
  for (const [name, wanted] of Object.entries(query.filters)) if (!valuesOf(collection, name, item).some((v) => wanted.includes(v))) return false;
  for (const [name, floor] of Object.entries(query.above)) if (!((collection.above?.[name](item) ?? -Infinity) > floor)) return false;
  if (query.words.length === 0) return true;
  // A line per text, so a word never matches across two of them
  const text = fold(collection.search(item).filter(Boolean).join('\n'));
  return query.words.every((word) => text.includes(word));
}

function countBy<T>(collection: Collection<T>, name: string, items: T[]) {
  const counts = new Map<string, number>();
  for (const item of items) for (const value of new Set(valuesOf(collection, name, item))) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || compare(a.value, b.value));
}

// A cursor belongs to the query it came from: the same place means nothing in another order or another filter.
// `limit` and `facet` may change between pages.
function fingerprint({ words, filters, above, sort, descending }: CollectionQuery): string {
  const sorted = (o: object) => Object.entries(o).sort(([a], [b]) => compare(a, b));
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify([words, sorted(filters), sorted(above), sort, descending])) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  return hash.toString(36);
}

function writeCursor(at: Position, query: CollectionQuery): string {
  const bytes = new TextEncoder().encode(JSON.stringify([fingerprint(query), ...at]));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function readCursor(cursor: string, query: CollectionQuery): Position {
  let parsed: unknown;
  try {
    const binary = atob(cursor.replace(/-/g, '+').replace(/_/g, '/'));
    parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
  } catch {
    throw badRequest('invalid_cursor', 'cursor is not one this endpoint returned');
  }
  if (!Array.isArray(parsed) || parsed.length !== 3) throw badRequest('invalid_cursor', 'cursor is not one this endpoint returned');
  const [print, value, id] = parsed as unknown[];
  if ((typeof value !== 'string' && typeof value !== 'number') || typeof id !== 'string') throw badRequest('invalid_cursor', 'cursor is not one this endpoint returned');
  if (print !== fingerprint(query)) throw badRequest('invalid_cursor', 'cursor belongs to another search, filter or sort');
  return [value, id];
}
