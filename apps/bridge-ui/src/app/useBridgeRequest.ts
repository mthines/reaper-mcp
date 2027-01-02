import { useEffect, useRef } from 'react';
import { track, type TrackEvent } from '../lib/analytics.js';
import { fetchText } from '../lib/fetch-text.js';
import { controlUrl, type BridgeAction } from '../lib/update.js';
import type { BridgeStatus } from '../lib/status.js';
import { DEMO } from './demo-mode.js';

/** Match the update notice's retry window. */
const REQUEST_RETRY_MS = 8000;

/** Returns false when the person cancels an update or an update/rebuild is already pending or running. */
export type BridgeRequest = (action: BridgeAction, source?: Extract<TrackEvent, { name: 'update_clicked' }>['source']) => false | void;

/**
 * Send an update/restart request to the bridge. A restart or a developer rebuild reloads the page once the bridge comes
 * back as a new run, since the installer may have replaced this page too. A release update never
 * reloads by itself: UpdateToasts tells the person it is ready and Reload is theirs to press, so nothing is lost mid-read.
 */
export function useBridgeRequest(status: BridgeStatus | null, developerMode: boolean): BridgeRequest {
  const reloadAfter = useRef<'rebuild' | 'restart' | null>(null);
  const pending = useRef<{ action: 'update' | 'rebuild'; retryAt: number; previousJob: number | undefined } | null>(null);
  const update = status?.control?.update;
  const rebuild = update?.kind === 'rebuild';
  const state = update?.state;
  const jobStartedAt = update?.startedAt;
  const runStartedAt = status?.startedAt;
  const token = status?.control?.token;
  const restartCause = status?.control?.restartCause;
  const lastRun = useRef({ startedAt: runStartedAt, token });
  useEffect(() => {
    if (runStartedAt === undefined) return;
    const previous = lastRun.current;
    const restarted = previous.startedAt !== undefined && (runStartedAt !== previous.startedAt || token !== previous.token);
    lastRun.current = { startedAt: runStartedAt, token };
    if (restarted) {
      // Requests can be dropped or come from another tab. Only infer the cause for bridges that don't report it.
      const shouldReload = restartCause === undefined
        ? reloadAfter.current !== null || pending.current?.action === 'rebuild'
        : restartCause === 'rebuild' || (restartCause === 'restart' && reloadAfter.current === 'restart');
      pending.current = null;
      reloadAfter.current = null;
      if (shouldReload && !DEMO) {
        location.reload();
        return;
      }
    }
    if (!state) return;
    if (jobStartedAt !== pending.current?.previousJob) pending.current = null;
    if (reloadAfter.current !== 'restart') reloadAfter.current = rebuild && state === 'running' ? 'rebuild' : null;
  }, [rebuild, state, jobStartedAt, runStartedAt, token, restartCause]);
  // A rebuild can replace this page without changing the bridge script or restarting it.
  useEffect(() => {
    if (update?.state !== 'done' || !rebuild || DEMO) return;
    const key = `mcp-bridge-reloaded-${update.startedAt}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      return; // no way to remember the reload: never risk a reload loop
    }
    location.reload();
  }, [update?.state, update?.startedAt, rebuild]);
  return (action, source) => {
    if (!token || DEMO) return undefined;
    const startsJob = action === 'update' || action === 'rebuild';
    if (startsJob && (state === 'running' || status?.control?.sidecar?.state === 'running' || (pending.current && Date.now() < pending.current.retryAt))) return false;
    if (action === 'update' && developerMode && status?.control?.updateSource === 'clone' && !window.confirm(
      'Update pulls from main and may switch the bridge to that checkout. To install your local changes instead, cancel and choose Rebuild & reload.',
    )) return false;
    // The bridge has one request slot; don't let another click replace the first choice before a poll sees it.
    if (startsJob) pending.current = { action, retryAt: Date.now() + REQUEST_RETRY_MS, previousJob: jobStartedAt };
    if (action === 'restart') reloadAfter.current = action;
    void fetchText(controlUrl(action, token)); // the bridge's status shows whether it took
    if (action === 'update' && source) track({ name: 'update_clicked', source });
    return undefined;
  };
}
