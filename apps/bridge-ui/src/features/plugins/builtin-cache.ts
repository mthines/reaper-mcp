import { LoreKitHttpError } from './lorekit.js';
import type { PluginRecord } from './plugins.js';

// The built-in plugin records are public, change a few times a month and cost LoreKit about 0.5 MB per
// page load, so every window of this origin shares one copy in localStorage and reloads it only when it is
// old and someone is looking at the page.

export const BUILTIN_CACHE_KEY = 'mcp_bridge.builtin_records';
/** How long a loaded copy is used without asking LoreKit again */
export const BUILTIN_TTL_MS = 6 * 60 * 60_000;
/** After a failed load, how long before the next try */
export const BUILTIN_RETRY_MS = 30 * 60_000;
/** How often an open window checks (locally, no request) whether its copy has expired */
const CHECK_MS = 5 * 60_000;

// Remember deferred publishes across refresh loops, but not across page loads or browser tabs.
// The built-in read token is fixed for this page; personal reads do not use this cache.
const pendingForces = new Set<string>();

/** What a cached copy must match: another LoreKit address or page release (its record shape) never reuses it */
export interface BuiltInCacheKey {
  api: string;
  version: string;
}

interface Stored extends BuiltInCacheKey {
  at: number;
  records: PluginRecord[];
}

/** The parts of the browser the refresh reads, so a test can drive time, storage and visibility. */
export interface BuiltInEnv {
  storage: Pick<Storage, 'getItem' | 'setItem'> | null;
  now(): number;
  hidden(): boolean;
  /** Calls back whenever the page becomes visible; returns how to stop */
  onVisible(callback: () => void): () => void;
}

export function browserEnv(): BuiltInEnv {
  let storage: Storage | null = null;
  try {
    storage = localStorage;
  } catch {
    // storage blocked: every window loads for itself
  }
  return {
    storage,
    now: () => Date.now(),
    hidden: () => document.hidden,
    onVisible(callback) {
      const onChange = () => {
        if (!document.hidden) callback();
      };
      document.addEventListener('visibilitychange', onChange);
      return () => document.removeEventListener('visibilitychange', onChange);
    },
  };
}

/** The saved copy and when it was loaded; null when there is none this page can use. */
export function readBuiltInCache(key: BuiltInCacheKey, env: BuiltInEnv): { records: PluginRecord[]; at: number } | null {
  try {
    const raw = env.storage?.getItem(BUILTIN_CACHE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<Stored> | null;
    if (!stored || stored.api !== key.api || stored.version !== key.version) return null;
    if (typeof stored.at !== 'number' || stored.at > env.now() || !Array.isArray(stored.records)) return null;
    return { records: stored.records, at: stored.at };
  } catch {
    return null;
  }
}

function writeBuiltInCache(key: BuiltInCacheKey, records: PluginRecord[], env: BuiltInEnv): void {
  try {
    env.storage?.setItem(BUILTIN_CACHE_KEY, JSON.stringify({ ...key, at: env.now(), records } satisfies Stored));
  } catch {
    // storage full or blocked: the next window just loads for itself
  }
}

interface KeepFresh {
  key: BuiltInCacheKey;
  load: () => Promise<PluginRecord[]>;
  /** LoreKit's deadline for this load, which can outlive this refresh loop */
  retryAt: () => number;
  onLoaded: (records: PluginRecord[]) => void;
  onFailed: (error: unknown) => void;
  /** Load now whatever the copy's age or the page's visibility (after a publish) */
  force?: boolean;
  env?: BuiltInEnv;
}

/**
 * Keeps the built-in records current for one window and returns how to stop. A copy younger than the TTL means no
 * request, and one another window stored meanwhile is adopted; an older one is reloaded the next time the page is
 * visible; a failed load (an empty answer included) waits before the next try.
 * The first call decides at once, then the page's visibility and a local timer re-decide.
 */
export function keepBuiltInFresh({ key, load, retryAt, onLoaded, onFailed, force = false, env = browserEnv() }: KeepFresh): () => void {
  let stopped = false;
  let loading = false;
  let lastFailure = -Infinity;
  const forceKey = JSON.stringify([key.api, key.version]);
  if (force) pendingForces.add(forceKey);
  // The newest copy this window has used: the one it first painted, its own load, or one another window stored
  let seen = readBuiltInCache(key, env)?.at ?? -Infinity;

  const run = async () => {
    if (loading) return;
    loading = true;
    try {
      const records = await load();
      // An empty list is a degraded answer, not a copy worth keeping for the whole TTL
      if (records.length === 0) throw new Error('LoreKit returned no built-in records');
      writeBuiltInCache(key, records, env);
      seen = env.now();
      if (!stopped) {
        pendingForces.delete(forceKey);
        onLoaded(records);
      }
    } catch (e) {
      if (stopped) return;
      if (!(e instanceof LoreKitHttpError) || e.retryAt === undefined) {
        lastFailure = env.now();
        pendingForces.delete(forceKey);
      }
      onFailed(e);
    } finally {
      loading = false;
    }
  };

  const check = () => {
    if (stopped || env.hidden()) return;
    const cached = readBuiltInCache(key, env);
    if (cached && env.now() - cached.at < BUILTIN_TTL_MS && !pendingForces.has(forceKey)) {
      if (cached.at > seen) {
        seen = cached.at;
        onLoaded(cached.records);
      }
      return;
    }
    if (env.now() < retryAt() || env.now() - lastFailure < BUILTIN_RETRY_MS) return;
    void run();
  };

  if (force && env.now() >= retryAt()) void run();
  else check();
  const timer = setInterval(check, CHECK_MS);
  const stopVisible = env.onVisible(check);
  return () => {
    stopped = true;
    clearInterval(timer);
    stopVisible();
  };
}
