import { useQuery } from '@tanstack/react-query';
import { fetchSite, fetchUserEntries, mayAskAgain, recordsClient, RecordsHttpError, recordsRetryAt } from '../plugins/index.js';
import { listInfluences, type BuiltInProfile, type Influence, type InfluenceRecord } from './influences.js';

const MINUTE = 60_000;

export interface InfluenceFeed {
  influences: Influence[];
  /** A layer that will answer hasn't yet */
  loading: boolean;
  /** The built-in list isn't here (loading or failed), so what is built in is unknown */
  builtInMissing?: boolean;
  userLayer: 'on' | 'off' | 'error';
  problem?: string;
  /** Ask again for what failed */
  retry?: () => void;
}

async function fetchOwn(token: string, signal: AbortSignal): Promise<InfluenceRecord[]> {
  // A 429 to any read with this token (the Plugins tab's too) says when to come back: not before, not even on Try again
  const retryAt = recordsRetryAt(__LOREKIT_API__, token);
  if (retryAt > Date.now()) throw new RecordsHttpError(429, 'LoreKit answered 429', retryAt);
  const entries = await fetchUserEntries(__LOREKIT_API__, token, 'user::influences::', 'influence', signal);
  return entries.map((e) => ({ key: e.key, value: e.value ?? '', tags: e.tags ?? [], updatedAt: e.updated_at ? Date.parse(e.updated_at) : 0 }));
}

const why = (error: Error) => ('status' in error ? `it answered ${String(error.status)}` : error.message).replace(/\.$/, '');

/** Built-in influences from the site and the viewer's own from LoreKit, read only while `enabled`. */
export function useInfluences(enabled: boolean, token: string | null): InfluenceFeed {
  const builtIn = useQuery(
    {
      queryKey: ['influences', 'site', 'built-in'],
      queryFn: async ({ signal }) => (await fetchSite<{ records: BuiltInProfile[] }>('/influences', {}, signal)).records,
      enabled: (query) => enabled && mayAskAgain(query),
    },
    recordsClient,
  );
  const own = useQuery(
    {
      queryKey: ['influences', token, 'own'],
      queryFn: ({ signal }) => fetchOwn(token as string, signal),
      enabled: (query) => enabled && token !== null && mayAskAgain(query),
      // Short: the view is where a viewer looks for the influence they just added
      staleTime: MINUTE,
      meta: { layer: 'user' },
    },
    recordsClient,
  );
  const failed = [builtIn, token === null ? null : own].filter((q) => q?.isError);
  const problems = [
    builtIn.error && `Built-in influences couldn’t be loaded: ${why(builtIn.error)}.`,
    token !== null && own.error && `Your influences couldn’t be loaded: ${why(own.error)}.`,
  ].filter(Boolean);
  return {
    influences: listInfluences((token !== null && own.data) || [], builtIn.data ?? []),
    loading: builtIn.isLoading || (token !== null && own.isLoading),
    builtInMissing: builtIn.data === undefined,
    userLayer: token === null ? 'off' : own.isError ? 'error' : 'on',
    problem: problems.join(' ') || undefined,
    retry: failed.length ? () => failed.forEach((q) => void q?.refetch()) : undefined,
  };
}
