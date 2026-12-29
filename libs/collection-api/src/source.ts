/** A complete list and when it was loaded. */
export interface Snapshot<T> {
  items: readonly T[];
  loadedAt: number;
  /** The list is past its time, because reloading it failed */
  stale: boolean;
  /** For a stale list whose reload failed: when the next reload is tried (ms); another instance may store a newer list sooner */
  retryAt?: number;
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
  /** Keeps work going after the answer is sent. With it, an expired list is answered at once and reloaded behind the answer */
  background?(work: Promise<void>): void;
  onError?(error: unknown): void;
  now?(): number;
}

export type Stored<T> = Pick<Snapshot<T>, 'items' | 'loadedAt'>;

export interface Store<T> {
  read(): Promise<Stored<T> | undefined>;
  write(list: Stored<T>): Promise<void>;
  /** When a failed load may be tried again, so one process's failure is not repeated by the others. 0 after a load that worked */
  readRetryAt(): Promise<number | undefined>;
  writeRetryAt(retryAt: number): Promise<void>;
}

/** The longest wait after a failure. A shared wait outlives a deployment, so a fixed cause must not have to sit out a day */
const MAX_WAIT_MS = 3_600_000;

/** When to try again after `error`: at its `retryAt` when it has one, else after `retryMs`, and within the hour. */
export function retryTime(error: unknown, now: number, retryMs: number): number {
  const asked = (error as { retryAt?: unknown } | null)?.retryAt;
  return Math.min(typeof asked === 'number' && asked > now ? asked : now + retryMs, now + MAX_WAIT_MS);
}

/** While waiting to load again, how often to look for a list another process loaded meanwhile */
const LOOK_MS = 60_000;

/** Keeps the last complete list in memory. However many readers there are, one load runs at a time. */
export function cachedSource<T>({ load, ttlMs, retryMs, store, background, onError, now = Date.now }: SourceOptions<T>): CachedSource<T> {
  let last: Stored<T> | undefined;
  let restoring: Promise<void> | undefined;
  let loading: Promise<void> | undefined;
  let retryAt = -Infinity;
  let lookAt = -Infinity;

  const shared = async <R>(use: (store: Store<T>) => Promise<R>): Promise<R | undefined> => {
    try {
      return store && (await use(store));
    } catch (error) {
      onError?.(error);
      return undefined;
    }
  };

  const restore = async () => {
    const [stored, sharedRetryAt] = await Promise.all([shared((s) => s.read()), shared((s) => s.readRetryAt())]);
    if (stored && (!last || stored.loadedAt > last.loadedAt)) {
      last = stored;
      retryAt = -Infinity;
    }
    retryAt = Math.max(retryAt, sharedRetryAt ?? -Infinity);
    lookAt = now() + LOOK_MS;
    restoring = undefined;
  };

  const reload = async () => {
    try {
      const loaded = { items: await load(), loadedAt: now() };
      last = loaded;
      retryAt = -Infinity;
      await Promise.all([shared((s) => s.write(loaded)), shared((s) => s.writeRetryAt(0))]);
    } catch (error) {
      retryAt = retryTime(error, now(), retryMs);
      onError?.(error);
      await shared((s) => s.writeRetryAt(retryAt));
    } finally {
      loading = undefined;
    }
  };

  const expired = () => last === undefined || now() - last.loadedAt >= ttlMs;

  return {
    async read() {
      if (expired() && !loading && now() >= Math.min(lookAt, retryAt)) await (restoring ??= restore());
      if (expired() && now() >= retryAt) {
        const running = (loading ??= reload());
        if (last && background) background(running);
        else await running;
      }
      if (!last) throw new SourceUnavailableError(retryAt);
      return { ...last, stale: expired(), ...(expired() && retryAt > now() && { retryAt }) };
    },
  };
}
