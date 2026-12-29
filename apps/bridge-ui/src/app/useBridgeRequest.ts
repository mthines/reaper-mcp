import { useEffect, useRef } from 'react';
import { track, type TrackEvent } from '../lib/analytics.js';
import { controlUrl, type BridgeAction } from '../lib/update.js';
import type { BridgeStatus } from '../lib/status.js';
import { DEMO } from './demo-mode.js';

/** Returns false when the person cancels an update. */
export type BridgeRequest = (action: BridgeAction, source?: Extract<TrackEvent, { name: 'update_clicked' }>['source']) => false | void;

/**
 * Send an update/restart request to the bridge. A restart or a developer rebuild reloads the page once the bridge comes
 * back as a new run (its startedAt changes), since the installer may have replaced this page too. A release update never
 * reloads by itself: UpdateToasts tells the person it is ready and Reload is theirs to press, so nothing is lost mid-read.
 */
export function useBridgeRequest(status: BridgeStatus | null, developerMode: boolean): BridgeRequest {
  const reloadAfter = useRef<'rebuild' | 'restart' | null>(null);
  const update = status?.control?.update;
  const rebuild = update?.kind === 'rebuild';
  const state = update?.state;
  useEffect(() => {
    if (reloadAfter.current === 'restart' || !state) return;
    reloadAfter.current = rebuild && state === 'running' ? 'rebuild' : null;
  }, [rebuild, state]);
  const runStartedAt = status?.startedAt;
  const startedAt = useRef(runStartedAt);
  useEffect(() => {
    if (runStartedAt === undefined || runStartedAt === startedAt.current) return;
    const restarted = startedAt.current !== undefined;
    startedAt.current = runStartedAt;
    if (restarted && reloadAfter.current) {
      reloadAfter.current = null;
      location.reload();
    }
  }, [runStartedAt]);
  // An update that left the bridge script as it was doesn't restart it, but the installer still replaced this page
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
    const token = status?.control?.token;
    if (!token || DEMO) return undefined;
    if (action === 'update' && developerMode && status.control?.updateSource === 'clone' && !window.confirm(
      'Update pulls from main and may switch the bridge to that checkout. To install your local changes instead, cancel and choose Rebuild & reload.',
    )) return false;
    if (action === 'rebuild' || action === 'restart') reloadAfter.current = action;
    if (action === 'update' && reloadAfter.current === 'rebuild') reloadAfter.current = null;
    fetch(controlUrl(action, token), { cache: 'no-store' }).catch(() => {
      /* the bridge's status shows whether it took */
    });
    if (action === 'update' && source) track({ name: 'update_clicked', source });
    return undefined;
  };
}
