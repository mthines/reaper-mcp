/** A complete list and when it was loaded. */
export interface Snapshot<T> {
  items: readonly T[];
  loadedAt: number;
  /** The list is past its time, because reloading it failed */
  stale: boolean;
}

export interface CachedSource<T> {
  read(): Promise<Snapshot<T>>;
}

/** There is no list to answer with: the first load failed. */
export class SourceUnavailableError extends Error {
  constructor(readonly retryAt: number) {
    super('The list could not be loaded');
    this.name = 'SourceUnavailableError';
  }
}

export interface SourceOptions<T> {
  /** Loads the whole list, or throws: a partial list must never be returned. An error may carry `retryAt` (ms) */
  load(): Promise<readonly T[]>;
  /** How long a list is used before it is loaded again */
  ttlMs: number;
  /** After a failed load, how long before the next try, unless the error says */
  retryMs: number;
  /** A copy that outlives this process and is shared with others, asked before loading. Its failures are only reported */
  store?: Store<T>;
  onError?(error: unknown): void;
  now?(): number;
}

export type Stored<T> = Pick<Snapshot<T>, 'items' | 'loadedAt'>;

export interface Store<T> {
  read(): Promise<Stored<T> | undefined>;
  write(list: Stored<T>): Promise<void>;
}

/** Keeps the last complete list in memory. However many readers there are, one load runs at a time. */
export function cachedSource<T>({ load, ttlMs, retryMs, store, onError, now = Date.now }: SourceOptions<T>): CachedSource<T> {
  let last: Stored<T> | undefined;
  let loading: Promise<void> | undefined;
  let retryAt = -Infinity;

  const shared = async <R>(use: (store: Store<T>) => Promise<R>): Promise<R | undefined> => {
    try {
      return store && (await use(store));
    } catch (error) {
      onError?.(error);
      return undefined;
    }
  };

  const reload = async () => {
    try {
      const stored = await shared((s) => s.read());
      if (stored && (!last || stored.loadedAt > last.loadedAt)) last = stored;
      if (fresh()) return;
      const loaded = { items: await load(), loadedAt: now() };
      last = loaded;
      retryAt = -Infinity;
      await shared((s) => s.write(loaded));
    } catch (error) {
      const asked = (error as { retryAt?: unknown } | null)?.retryAt;
      retryAt = typeof asked === 'number' && asked > now() ? asked : now() + retryMs;
      onError?.(error);
    } finally {
      loading = undefined;
    }
  };

  const fresh = () => last !== undefined && now() - last.loadedAt < ttlMs;

  return {
    async read() {
      if (!fresh() && now() >= retryAt) await (loading ??= reload());
      if (!last) throw new SourceUnavailableError(retryAt);
      return { ...last, stale: !fresh() };
    },
  };
}
