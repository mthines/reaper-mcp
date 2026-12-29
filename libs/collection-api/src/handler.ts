import { ApiError } from './errors.js';
import { parseQuery, queryCollection, type Collection } from './query.js';
import { SourceUnavailableError, type CachedSource } from './source.js';

export interface EndpointOptions<T, P> {
  source: CachedSource<T>;
  /** Reads the request's parameters, or throws an `ApiError`. Runs before the source is touched */
  parse(params: URLSearchParams): P;
  answer(items: readonly T[], request: P): unknown | Promise<unknown>;
  /** How long an answer may be reused, in seconds: by the browser, and by the CDN in front */
  cache: { browser: number; cdn: number };
  onError?(error: unknown): void;
}

// A page on another origin can't read Retry-After unless it is exposed
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Retry-After' };
const METHODS = 'GET, HEAD, OPTIONS';
/** A stale list is offered again soon, so a recovered source shows quickly */
const STALE_SECONDS = 60;

/** A public, read-only JSON endpoint over a cached list, as a web-standard request handler. */
export function endpoint<T, P>({ source, parse, answer, cache, onError }: EndpointOptions<T, P>): (request: Request) => Promise<Response> {
  return async (request) => {
    const respond = (status: number, body: unknown, headers: Record<string, string>) =>
      new Response(request.method === 'HEAD' ? null : JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', ...headers } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Allow-Methods': METHODS, 'Access-Control-Max-Age': '86400' } });
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') throw new ApiError(405, 'method_not_allowed', 'This endpoint is read-only', { Allow: METHODS });
      const parsed = parse(new URL(request.url).searchParams);
      const { items, stale } = await source.read();
      const [browser, cdn] = stale ? [STALE_SECONDS, STALE_SECONDS] : [cache.browser, cache.cdn];
      return respond(200, await answer(items, parsed), { 'Cache-Control': `public, max-age=${browser}, s-maxage=${cdn}, stale-while-revalidate=${cdn}` });
    } catch (error) {
      const failure = toApiError(error);
      // Only what nobody expected: a bad request is the caller's, and the source reports its own failures
      if (!(error instanceof ApiError) && !(error instanceof SourceUnavailableError)) onError?.(error);
      return respond(failure.status, { error: { code: failure.code, message: failure.message } }, { 'Cache-Control': 'no-store', ...failure.headers });
    }
  };
}

/** The list endpoint of a collection: `q`, its filters, `sort`, `limit`, `cursor` and `facet`. */
export function collectionEndpoint<T>({ collection, view, ...rest }: Pick<EndpointOptions<T, never>, 'source' | 'cache' | 'onError'> & { collection: Collection<T>; /** What the list shows of an item */ view(item: T): unknown }) {
  return endpoint({
    ...rest,
    parse: (params) => parseQuery(collection, params),
    answer: (items, query) => {
      const page = queryCollection(collection, items, query);
      return { ...page, items: page.items.map(view) };
    },
  });
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof SourceUnavailableError) {
    const seconds = Math.max(1, Math.ceil((error.retryAt - Date.now()) / 1000));
    return new ApiError(503, 'unavailable', 'The list is unavailable right now. Try again later.', { 'Retry-After': String(seconds) });
  }
  return new ApiError(500, 'internal', 'Something went wrong');
}
