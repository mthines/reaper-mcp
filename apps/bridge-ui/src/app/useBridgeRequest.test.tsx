// @vitest-environment jsdom
import { act, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { track } from '../lib/analytics.js';
import type { BridgeStatus, BridgeUpdate } from '../lib/status.js';
import { useBridgeRequest, type BridgeRequest } from './useBridgeRequest.js';

vi.mock('../lib/analytics.js', () => ({ track: vi.fn() }));

let root: Root;
let request: BridgeRequest;
const reload = vi.fn();
const send = vi.fn<typeof fetch>();

function Probe({ status }: { status: BridgeStatus }) {
  const sendRequest = useBridgeRequest(status, true);
  useLayoutEffect(() => {
    request = sendRequest;
  });
  return null;
}

function poll(startedAt: number, update?: BridgeUpdate) {
  const status: BridgeStatus = {
    v: 1, ts: startedAt, startedAt, reaperVersion: '7.86', project: '', bridgeDir: '', commands: 0, errors: 0, deferMs: 0, recent: [],
    control: { token: 'test', canRestart: true, canUpdate: true, updateSource: 'clone', update },
  };
  act(() => root.render(<Probe status={status} />));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('location', { reload });
  vi.stubGlobal('fetch', send.mockResolvedValue(new Response()));
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  root = createRoot(document.createElement('div'));
});

afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

it('leaves reload manual when a release update restarts the bridge after a failed rebuild', () => {
  poll(1);
  request('rebuild');
  poll(1, { kind: 'rebuild', state: 'running', startedAt: 2, log: [] });
  poll(1, { kind: 'rebuild', state: 'failed', startedAt: 2, log: [] });
  request('update', 'changelog');
  poll(1, { kind: 'update', state: 'running', startedAt: 3, log: [] });
  poll(4);

  expect(send.mock.calls.map(([url]) => url)).toEqual([
    '/_/SET/EXTSTATE/MCPBridge/request/rebuild-test',
    '/_/SET/EXTSTATE/MCPBridge/request/update-test',
  ]);
  expect(reload).not.toHaveBeenCalled();
});

it('reloads once for a rebuild first seen after the retry window despite an early Update attempt', () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
  poll(1);
  request('rebuild');
  expect(request('update', 'changelog')).toBe(false);
  expect(window.confirm).not.toHaveBeenCalled();
  now.mockReturnValue(9001);
  poll(2); // The job can finish before any poll sees it running.
  poll(3);

  expect(send.mock.calls.map(([url]) => url)).toEqual(['/_/SET/EXTSTATE/MCPBridge/request/rebuild-test']);
  expect(reload).toHaveBeenCalledTimes(1);
});

it('leaves reload manual when Rebuild is attempted before any poll sees the update', () => {
  poll(1);
  request('update', 'notice');
  expect(request('rebuild')).toBe(false);
  poll(2);

  expect(window.confirm).toHaveBeenCalledTimes(1);
  expect(send.mock.calls.map(([url]) => url)).toEqual(['/_/SET/EXTSTATE/MCPBridge/request/update-test']);
  expect(reload).not.toHaveBeenCalled();
});

it('lets a dropped request be retried after the notice retry window', () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
  poll(1);
  request('rebuild');
  poll(1);
  now.mockReturnValue(8999);
  expect(request('update', 'notice')).toBe(false);
  now.mockReturnValue(9000);
  request('update', 'notice');
  poll(2);

  expect(send.mock.calls.map(([url]) => url)).toEqual([
    '/_/SET/EXTSTATE/MCPBridge/request/rebuild-test',
    '/_/SET/EXTSTATE/MCPBridge/request/update-test',
  ]);
  expect(reload).not.toHaveBeenCalled();
});

it('allows Try again as soon as status shows a new failed job of the same kind', () => {
  const failed = { kind: 'rebuild', state: 'failed', startedAt: 2, log: [] } satisfies BridgeUpdate;
  poll(1, failed);
  request('rebuild');
  poll(1, { ...failed });
  expect(request('rebuild')).toBe(false);
  poll(1, { ...failed, startedAt: 3 }); // The running state was not seen.
  request('rebuild');

  expect(send.mock.calls.map(([url]) => url)).toEqual([
    '/_/SET/EXTSTATE/MCPBridge/request/rebuild-test',
    '/_/SET/EXTSTATE/MCPBridge/request/rebuild-test',
  ]);
});

it('reloads after an externally started rebuild and does not send an update while it runs', () => {
  poll(1, { kind: 'rebuild', state: 'running', startedAt: 2, log: [] });
  expect(request('update', 'palette')).toBe(false);
  poll(3);

  expect(send).not.toHaveBeenCalled();
  expect(reload).toHaveBeenCalledTimes(1);
});

it.each(['notice', 'palette', 'changelog'] as const)('tracks an update from %s only once it is sent', (source) => {
  poll(1);
  vi.mocked(window.confirm).mockReturnValueOnce(false);
  expect(request('update', source)).toBe(false);
  expect(send).not.toHaveBeenCalled();
  expect(track).not.toHaveBeenCalled();

  request('update', source);
  expect(send.mock.calls).toEqual([['/_/SET/EXTSTATE/MCPBridge/request/update-test', { cache: 'no-store' }]]);
  expect(vi.mocked(track).mock.calls).toEqual([[{ name: 'update_clicked', source }]]);
});

it('reloads once when a rebuild completes without restarting the bridge', () => {
  poll(1, { kind: 'rebuild', state: 'running', startedAt: 2, log: [] });
  poll(1, { kind: 'rebuild', state: 'done', startedAt: 2, log: [] });
  poll(1, { kind: 'rebuild', state: 'done', startedAt: 2, log: [] });

  expect(reload).toHaveBeenCalledTimes(1);
});
