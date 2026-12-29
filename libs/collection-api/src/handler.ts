import { ApiError } from './errors.js';
import { parseQuery, queryCollection, type Collection } from './query.js';
import { SourceUnavailableError, type CachedSource } from './source.js';

export interface EndpointOptions<T, P> {
  source: CachedSource<T>;
  /** Reads the request's parameters, or throws an `ApiError`. Runs before the source is touched */
  parse(params: URLSearchParams): P;
  answer(items: readonly T[], request: P): unknown | Promise<unknown>;
  /** How long an answer may be reused at most, in seconds: by the browser, and by the CDN in front. The CDN's counts from when the list was loaded */
  cache: { browser: number; cdn: number };
  onError?(error: unknown): void;
  now?(): number;
}

// A page on another origin can't read Retry-After unless it is exposed
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Retry-After' };
const METHODS = 'GET, HEAD, OPTIONS';
/** The shortest an answer is reused, and how long an expired one may still be: a reloaded list shows quickly */
const STALE_SECONDS = 60;

/** A public, read-only JSON endpoint over a cached list, as a web-standard request handler. */
export function endpoint<T, P>({ source, parse, answer, cache, onError, now = Date.now }: EndpointOptions<T, P>): (request: Request) => Promise<Response> {
  return async (request) => {
    const respond = (status: number, body: unknown, headers: Record<string, string>) =>
      new Response(request.method === 'HEAD' ? null : JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', ...headers } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Allow-Methods': METHODS, 'Access-Control-Max-Age': '86400' } });
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') throw new ApiError(405, 'method_not_allowed', 'This endpoint is read-only', { Allow: METHODS });
      const parsed = parse(new URL(request.url).searchParams);
      const { items, loadedAt, stale, retryAt = 0 } = await source.read();
      // Every answer from one list expires with it: two pages kept for different times would contradict each other
      const left = stale ? Math.ceil((retryAt - now()) / 1000) : cache.cdn - Math.floor((now() - loadedAt) / 1000);
      const cdn = Math.min(cache.cdn, Math.max(STALE_SECONDS, left));
      const browser = Math.min(cache.browser, cdn);
      return respond(200, await answer(items, parsed), { 'Cache-Control': `public, max-age=${browser}, s-maxage=${cdn}, stale-while-revalidate=${STALE_SECONDS}` });
    } catch (error) {
      const failure = toApiError(error, now());
      // Only what nobody expected: a bad request is the caller's, and the source reports its own failures
      if (!(error instanceof ApiError) && !(error instanceof SourceUnavailableError)) onError?.(error);
      return respond(failure.status, { error: { code: failure.code, message: failure.message } }, { 'Cache-Control': 'no-store', ...failure.headers });
    }
  };
}

/** The list endpoint of a collection: `q`, its filters, `sort`, `limit`, `cursor` and `facet`. */
export function collectionEndpoint<T>({ collection, view, ...rest }: Pick<EndpointOptions<T, never>, 'source' | 'cache' | 'onError' | 'now'> & { collection: Collection<T>; /** What the list shows of an item */ view(item: T): unknown }) {
  return endpoint({
    ...rest,
    parse: (params) => parseQuery(collection, params),
    answer: (items, query) => {
      const page = queryCollection(collection, items, query);
      return { ...page, items: page.items.map(view) };
    },
  });
}

function toApiError(error: unknown, now: number): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof SourceUnavailableError) {
    const seconds = Math.max(1, Math.ceil((error.retryAt - now) / 1000));
    return new ApiError(503, 'unavailable', 'The list is unavailable right now. Try again later.', { 'Retry-After': String(seconds) });
  }
  return new ApiError(500, 'internal', 'Something went wrong');
}
