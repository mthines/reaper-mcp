import { useEffect, useState } from 'react';
import { track } from '../../lib/analytics.js';
import { fetchText } from '../../lib/fetch-text.js';
import { fetchRecords, LoreKitHttpError, parseInstalled, parseUsed, publishRecord, recordsRetryAt } from './lorekit.js';
import { outageReporter } from './knowledge-failures.js';
import { browserEnv, keepBuiltInFresh, readBuiltInCache, type BuiltInCacheKey } from './builtin-cache.js';
import type { InstalledFx, KnowledgeFeed, PluginRecord, UsedFx } from './plugins.js';
import { parseExtStateKey } from '../../lib/status.js';


// The project's FX change while mixing; the installed list only when plugins are (re)scanned
const USED_POLL_MS = 5_000;
const INSTALLED_EVERY = 6;
// The viewer's own records change while they teach the agent, so they reload more often than the built-in ones (builtin-cache.ts)
const USER_REFRESH_MS = 10 * 60_000;
const BUILTIN_KEY: BuiltInCacheKey = { api: __LOREKIT_API__, version: __VERSION__ };
export const LOREKIT_TOKEN_KEY = 'mcp_bridge.lorekit_token';
/** The viewer's lk_rw_ token for publishing into the built-in layer (reaper-mcp org members only) */
export const LOREKIT_PUBLISH_TOKEN_KEY = 'mcp_bridge.lorekit_publish_token';

export function loadLoreKitToken(key = LOREKIT_TOKEN_KEY): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveLoreKitToken(token: string | null, key = LOREKIT_TOKEN_KEY): void {
  try {
    if (token) localStorage.setItem(key, token);
    else localStorage.removeItem(key);
  } catch {
    // per-viewer convenience only
  }
}

/**
 * The live Plugins feed: installed FX from the bridge (ExtState `installed`, republished by the bridge
 * when it changes) joined with plugin records read from LoreKit. Undefined until the bridge has
 * published its list, so the tab stays hidden on a bridge that predates it.
 */
export function useKnowledge(enabled: boolean, userToken: string | null, publishToken: string | null = null): KnowledgeFeed | undefined {
  const [installed, setInstalled] = useState<{ supported: boolean; fx: InstalledFx[] } | null>(null);
  // First paint is the copy an earlier load of this origin left in localStorage, if any
  const [builtIn, setBuiltIn] = useState<{ records: PluginRecord[]; error?: string } | null>(() => {
    const cached = enabled ? readBuiltInCache(BUILTIN_KEY, browserEnv()) : null;
    return cached && { records: cached.records };
  });
  // Kept with the token it was loaded with, so a changed or removed token never shows the old records
  const [loaded, setUser] = useState<{ token: string; records: PluginRecord[]; error?: string } | null>(null);
  const user = loaded && loaded.token === userToken ? loaded : null;
  const [used, setUsed] = useState<UsedFx[] | undefined>(undefined);
  // Bumped after a publish so both layers are read again straight away
  const [reload, setReload] = useState(0);
  // A layer that keeps failing is one event, not one per refresh
  const [builtInOutage] = useState(() => outageReporter((reason) => track({ name: 'knowledge_load_failed', layer: 'built-in', reason })));
  const [userOutage] = useState(() => outageReporter((reason) => track({ name: 'knowledge_load_failed', layer: 'user', reason })));

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let n = 0;
    let haveInstalled = false;
    const tick = async () => {
      if (!document.hidden) {
        const withInstalled = !haveInstalled || n % INSTALLED_EVERY === 0;
        n += 1;
        // null: bridge unreachable, keep the last lists
        const body = await fetchText(`/_/GET/EXTSTATE/MCPBridge/used${withInstalled ? ';GET/EXTSTATE/MCPBridge/installed' : ''}`);
        if (body !== null) {
          const nextUsed = parseUsed(parseExtStateKey(body, 'used'));
          if (!cancelled && nextUsed) setUsed((prev) => keepSame(prev, nextUsed));
          const next = withInstalled ? parseInstalled(parseExtStateKey(body, 'installed')) : null;
          if (!cancelled && next) {
            haveInstalled = true;
            setInstalled((prev) => keepSame(prev, next));
          }
        }
      }
      if (!cancelled) timer = setTimeout(tick, USED_POLL_MS);
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled]);

  const ready = enabled && installed !== null;

  // After a publish (reload > 0) the built-in layer is read again at once; otherwise a copy younger than the TTL is kept
  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    const stop = keepBuiltInFresh({
      key: BUILTIN_KEY,
      load: () => fetchRecords(__LOREKIT_API__, __LOREKIT_TOKEN__, 'built-in', ctrl.signal),
      retryAt: () => recordsRetryAt(__LOREKIT_API__, __LOREKIT_TOKEN__, 'built-in'),
      onLoaded: (records) => {
        builtInOutage.loaded();
        setBuiltIn({ records });
      },
      onFailed: (e) => {
        builtInOutage.failed(e);
        setBuiltIn((prev) => ({ records: prev?.records ?? [], error: errorText(e) }));
      },
      force: reload > 0,
    });
    return () => {
      ctrl.abort();
      stop();
    };
  }, [ready, reload, builtInOutage]);

  // A different token is a different load: its failure is reported even if the last token's was
  useEffect(() => {
    userOutage.loaded();
  }, [userToken, userOutage]);

  useEffect(() => {
    if (!ready || !userToken) return;
    const ctrl = new AbortController();
    let nextLoadAt = -Infinity;
    let loading = false;
    // Not while the page is hidden; coming back to it loads if the last load is old
    const load = () => {
      if (document.hidden || loading || Date.now() < Math.max(nextLoadAt, recordsRetryAt(__LOREKIT_API__, userToken, 'user'))) return;
      nextLoadAt = Date.now() + USER_REFRESH_MS - 1_000;
      loading = true;
      fetchRecords(__LOREKIT_API__, userToken, 'user', ctrl.signal).then(
        (records) => {
          if (ctrl.signal.aborted) return;
          userOutage.loaded();
          setUser({ token: userToken, records });
        },
        (e: unknown) => {
          if (ctrl.signal.aborted) return;
          const rateLimited = e instanceof LoreKitHttpError && e.status === 429;
          if (rateLimited && e.retryAt !== undefined) nextLoadAt = e.retryAt;
          userOutage.failed(e);
          setUser((prev) => ({ token: userToken, records: rateLimited && prev?.token === userToken ? prev.records : [], error: errorText(e) }));
        },
      ).finally(() => { loading = false; });
    };
    load();
    const id = setInterval(load, USER_REFRESH_MS);
    document.addEventListener('visibilitychange', load);
    return () => {
      ctrl.abort();
      clearInterval(id);
      document.removeEventListener('visibilitychange', load);
    };
  }, [ready, userToken, reload, userOutage]);

  if (!ready || !installed) return undefined;
  const problems = [
    !installed.supported && 'This REAPER can’t list its installed plugins (needs REAPER 6.37 or newer).',
    builtIn?.error && `Built-in records couldn’t be loaded: ${builtIn.error}.`,
    user?.error && `Your records couldn’t be loaded: ${user.error}.`,
  ].filter(Boolean);
  return {
    installed: installed.fx,
    records: [...(builtIn?.records ?? []), ...(user?.records ?? [])],
    installedSupported: installed.supported,
    userLayer: !userToken ? 'off' : user?.error ? 'error' : 'on',
    problem: problems.length ? problems.join(' ') : undefined,
    used,
    publish: publishToken
      ? async (record, options) => {
          const result = await publishRecord(__LOREKIT_API__, publishToken, record, options);
          setReload((n) => n + 1);
          return result;
        }
      : undefined,
  };
}

/** The last list when a poll brought the same one, so the tab doesn't match every plugin again for nothing. */
const keepSame = <T,>(prev: T, next: T): T => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next);

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/\.$/, '');
