import { describe, expect, it } from 'vitest';
import { ApiError, parseQuery, queryCollection, type Collection } from './index.js';

interface Book {
  isbn: string;
  title: string;
  author?: string;
  genres: string[];
  year: number;
}

const books: Collection<Book> = {
  id: (b) => b.isbn,
  search: (b) => [b.title, b.author],
  filters: { genre: (b) => b.genres, author: (b) => b.author },
  above: { publishedAfter: (b) => b.year },
  sorts: { title: (b) => b.title, year: (b) => b.year },
  defaultSort: 'title',
};

const ask = (items: Book[], params: string) => queryCollection(books, items, parseQuery(books, new URLSearchParams(params)));

/** Every page from the first, following the cursor; `between` changes the list after each page. */
function walk(items: Book[], params: string, between: (items: Book[], seen: string[], page: number) => Book[] = (l) => l): string[] {
  const seen: string[] = [];
  let list = items;
  let cursor: string | null = null;
  for (let page = 0; page < 1000; page++) {
    const result = ask(list, cursor ? `${params}&cursor=${cursor}` : params);
    seen.push(...result.items.map((b) => b.isbn));
    if (!result.nextCursor) return seen;
    cursor = result.nextCursor;
    list = between(list, seen, page);
  }
  throw new Error('the cursor never reached the end');
}

// 237 books, shuffled, with only 5 titles and 7 years, so most neighbours tie and only the id tells them apart
const shelf: Book[] = Array.from({ length: 237 }, (_, i) => {
  const n = (i * 101) % 237;
  return { isbn: `b${String(n).padStart(3, '0')}`, title: ['Émile', 'dune', 'Dune', 'Zorba', 'emma'][n % 5], genres: [], year: 1990 + (n % 7) };
});

describe('paging', () => {
  it.each([1, 50, 100])('visits every item once, in order, %i at a time', (limit) => {
    const byYear = [...shelf].sort((a, b) => b.year - a.year || (a.isbn < b.isbn ? -1 : 1)).map((b) => b.isbn);
    expect(walk(shelf, `sort=-year&limit=${limit}`)).toEqual(byYear);
    const titles = walk(shelf, `limit=${limit}`);
    expect(titles).toHaveLength(237);
    expect(new Set(titles).size).toBe(237);
  });

  it('ends on an exact multiple without an empty page', () => {
    expect(ask(shelf.slice(0, 50), 'limit=50').nextCursor).toBeNull();
    expect(ask(shelf.slice(0, 51), 'limit=50').nextCursor).not.toBeNull();
  });

  it('skips and repeats nothing when items come and go between two pages', () => {
    const byYear = [...shelf].sort((a, b) => a.year - b.year || (a.isbn < b.isbn ? -1 : 1)).map((b) => b.isbn);
    // After each page: a book lands before everything already read, and the one the cursor points at disappears.
    // Paging by offset would repeat a book for the first and skip one for the second
    const added = walk(shelf, 'sort=year&limit=20', (list, _seen, page) => [{ isbn: `early${page}`, title: 'x', genres: [], year: 1000 }, ...list]);
    expect(added).toEqual(byYear);
    const removed = walk(shelf, 'sort=year&limit=20', (list, seen) => list.filter((b) => b.isbn !== seen.at(-1)));
    expect(removed).toEqual(byYear);
  });

  it('sorts without regard to case or accents', () => {
    const list = ['zebra', 'Éclair', 'apple', 'Fig'].map((title, i) => ({ isbn: String(i), title, genres: [], year: 1 }));
    expect(ask(list, '').items.map((b) => b.title)).toEqual(['apple', 'Éclair', 'Fig', 'zebra']);
    expect(ask(list, 'sort=-title').items.map((b) => b.title)).toEqual(['zebra', 'Fig', 'Éclair', 'apple']);
  });
});

const library: Book[] = [
  { isbn: '1', title: 'Dune', author: 'Frank Herbert', genres: ['sf', 'epic'], year: 1965 },
  { isbn: '2', title: 'Émile', author: 'Rousseau', genres: ['essay'], year: 1762 },
  { isbn: '3', title: 'Dune Messiah', author: 'Frank Herbert', genres: ['sf'], year: 1969 },
  { isbn: '4', title: 'Frankly', genres: ['essay', 'epic'], year: 2001 },
];
const ids = (params: string) => ask(library, params).items.map((b) => b.isbn);

describe('search and filters', () => {
  it('needs every word, in any of the searched texts', () => {
    expect(ids('q=dune')).toEqual(['1', '3']);
    expect(ids('q=herbert+MESSIAH')).toEqual(['3']);
    expect(ids('q=emile')).toEqual(['2']);
    expect(ids('q=dune+rousseau')).toEqual([]);
    expect(ids('q=%20%20')).toHaveLength(4);
  });

  it('keeps any of one filter’s values and all of the filters', () => {
    expect(ids('genre=essay&genre=sf').sort()).toEqual(['1', '2', '3', '4']);
    expect(ids('genre=epic&author=Frank+Herbert')).toEqual(['1']);
    expect(ids('publishedAfter=1965').sort()).toEqual(['3', '4']);
    expect(ids('q=dune&genre=epic')).toEqual(['1']);
  });

  it('counts all matches, not the page, and by the requested filter', () => {
    const page = ask(library, 'q=frank&limit=1&facet=genre');
    expect(page.items).toHaveLength(1);
    expect(page.total).toBe(3);
    expect(page.facets).toEqual({ genre: [{ value: 'epic', count: 2 }, { value: 'sf', count: 2 }, { value: 'essay', count: 1 }] });
    expect(ask(library, '').facets).toBeUndefined();
  });
});

describe('refused queries', () => {
  const cursor = ask(library, 'q=frank&limit=1').nextCursor;
  it.each([
    ['page=2', 'unknown_parameter'],
    ['constructor=x', 'unknown_parameter'],
    ['q=a&q=b', 'invalid_parameter'],
    [`q=${'x'.repeat(201)}`, 'invalid_parameter'],
    ['publishedAfter=soon', 'invalid_parameter'],
    ['publishedAfter=', 'invalid_parameter'],
    ['sort=isbn', 'invalid_sort'],
    ['limit=0', 'invalid_limit'],
    ['limit=101', 'invalid_limit'],
    ['limit=2.5', 'invalid_limit'],
    ['facet=year', 'invalid_facet'],
    ['cursor=%%%', 'invalid_cursor'],
    ['cursor=bnVsbA', 'invalid_cursor'],
    [`q=dune&cursor=${cursor}`, 'invalid_cursor'],
    [`q=frank&sort=year&cursor=${cursor}`, 'invalid_cursor'],
  ])('%s', (params, code) => {
    let error: unknown;
    try {
      ask(library, params);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, code });
  });

  it('accepts the cursor with its own query, whatever the page size', () => {
    expect(ids(`q=frank&limit=100&cursor=${cursor}`)).toHaveLength(2);
  });
});
