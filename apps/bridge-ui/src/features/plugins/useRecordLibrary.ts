import { useEffect, useState } from 'react';
import { parseQuery, queryCollection } from '@reaper-mcp/collection-api';
import { pluginCollection, type PluginRecord } from '@reaper-mcp/plugin-records';
import { elsewhere, recordRow, type KnowledgeFeed, type PluginRow } from './plugins.js';
import { useRecordPages } from './record-queries.js';
import { useSettled } from '../../lib/useSettled.js';

/** Typing asks once it pauses */
const SEARCH_DELAY_MS = 300;
/** The endpoint refuses a longer search */
const MAX_SEARCH = 200;

export interface RecordLibraryState {
  rows: PluginRow[];
  /** `more`: further pages load as the end of the list comes into view */
  state: 'loading' | 'failed' | 'more' | 'done';
  retry: () => void;
  /** Goes on the element that marks the end of the list */
  endRef: (el: HTMLElement | null) => void;
}

/**
 * The known plugins that aren't installed here, a page at a time as the viewer reaches the end of `scroller`. The endpoint
 * lists and searches every record; the installed ones are left out here, so what is installed never leaves the page.
 */
export function useRecordLibrary(feed: KnowledgeFeed | undefined, query: string, scroller: HTMLElement | null, enabled: boolean): RecordLibraryState {
  const typed = query.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, MAX_SEARCH).trim();
  const q = useSettled(typed, SEARCH_DELAY_MS);
  const settled = q === typed;

  // Which end was seen: a page that arrives or a search that settles moves the end, so it has to be seen again before the next one loads
  const [end, setEnd] = useState<HTMLElement | null>(null);
  const [seen, setSeen] = useState('');
  const canObserve = typeof IntersectionObserver !== 'undefined';
  const [loadedPages, setLoadedPages] = useState(0);
  const place = `${loadedPages}:${settled}:${q}`;
  // Typing empties the list until it pauses: the end coming into view then is not the viewer reaching it
  const near = enabled && settled && (!canObserve || seen === place);
  const { data, isFetching, isError, isFetchNextPageError, hasNextPage, fetchNextPage, refetch } = useRecordPages(feed?.library, q, near);
  const pages = data?.pages ?? [];
  if (pages.length !== loadedPages) setLoadedPages(pages.length);

  useEffect(() => {
    if (!enabled || !end || !scroller || !canObserve) return;
    // Rooted in the scrolling list, so the margin counts: a screenful ahead of the end
    const io = new IntersectionObserver((entries) => setSeen(entries.at(-1)?.isIntersecting ? place : ''), { root: scroller, rootMargin: '0px 0px 600px 0px' });
    io.observe(end);
    return () => io.disconnect();
  }, [enabled, end, scroller, canObserve, place]);

  useEffect(() => {
    if (near && hasNextPage && !isFetching && !isError) void fetchNextPage();
  }, [near, hasNextPage, isFetching, isError, fetchNextPage]);

  const failed = isError && !isFetching;
  return {
    rows: feed && enabled ? libraryRows(feed, typed, settled ? pages.flatMap((p) => p.items) : []) : [],
    state: !settled || isFetching ? 'loading' : failed ? 'failed' : data && !hasNextPage ? 'done' : 'more',
    retry: () => void (isFetchNextPageError ? fetchNextPage() : refetch()),
    endRef: setEnd,
  };
}

/** The viewer's own records and the just published ones, which the endpoint doesn't list (yet), then its pages; each record once. */
function libraryRows(feed: KnowledgeFeed, q: string, listed: PluginRecord[]): PluginRow[] {
  const local = [...feed.records.filter((r) => r.layer === 'user'), ...(feed.published ?? [])];
  // Searched by the endpoint's own rules
  const found = queryCollection(pluginCollection, local, { ...parseQuery(pluginCollection, new URLSearchParams({ q })), limit: Infinity }).items;
  const taken = new Set(local.map((r) => r.key));
  const others = new Map(listed.filter((r) => !taken.has(r.key)).map((r) => [r.key, r]));
  return [...found, ...others.values()].filter(elsewhere(feed)).map(recordRow);
}
