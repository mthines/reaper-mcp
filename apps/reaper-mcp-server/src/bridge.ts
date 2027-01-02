import { randomUUID } from 'node:crypto';
import { unlinkSync } from 'node:fs';
import { appendFile, readFile, rename, writeFile, readdir, unlink, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir, platform } from 'node:os';
import type { BridgeCommand, CommandType } from '@reaper-mcp/protocol';
import type { BridgeResponse } from '@reaper-mcp/protocol';
import { ProxyTracerProvider, SpanKind, SpanStatusCode } from '@opentelemetry/api';
import {
  getTracer,
  emitLog,
  exceptionAttributes,
  redactHome,
  getCommandDurationHistogram,
  getHandlerDurationHistogram,
  getPickupDurationHistogram,
  updateBridgeDiagnostics,
  type LogLevel,
} from './telemetry.js';
import { getSessionInfo } from './session.js';
import { notePageLink } from './page-link.js';
import { noteLoggedFailure } from './call-outcome.js';

const POLL_INTERVAL_MS = 10;

// RPC identity for bridge spans: Dash0 classifies them as RPC and groups by command.
const BRIDGE_RPC_SYSTEM = 'reaper_bridge';
const BRIDGE_RPC_SERVICE = 'reaper.Bridge';
const DEFAULT_TIMEOUT_MS = 10_000;
const PROFILE_BRIDGE = process.env['BRIDGE_PROFILE'] === '1';

/** Per-command phase timing, exported for profiling tests. */
export interface BridgePhaseTimings {
  spanSetupMs: number;
  ensureDirMs: number;
  writeMs: number;
  pollWaitMs: number;
  pollAttempts: number;
  readParseMs: number;
  cleanupMs: number;
  metricsMs: number;
  totalMs: number;
}

/** Last command's phase timings — only populated when BRIDGE_PROFILE=1 */
export let lastTimings: BridgePhaseTimings | null = null;

/**
 * Resolves the REAPER resource path based on OS.
 * - macOS: ~/Library/Application Support/REAPER
 * - Windows: %APPDATA%/REAPER
 * - Linux: ~/.config/REAPER
 */
export function getReaperResourcePath(): string {
  return process.env['REAPER_RESOURCE_PATH'] || defaultResourcePath();
}

export function defaultResourcePath(): string {
  const home = homedir();
  switch (platform()) {
    case 'darwin':
      return join(home, 'Library', 'Application Support', 'REAPER');
    case 'win32':
      return join(process.env['APPDATA'] ?? join(home, 'AppData', 'Roaming'), 'REAPER');
    default: // linux
      return join(home, '.config', 'REAPER');
  }
}

function getBridgeDir(): string {
  return join(getReaperResourcePath(), 'Scripts', 'mcp_bridge_data');
}

export async function ensureBridgeDir(): Promise<string> {
  const dir = getBridgeDir();
  await mkdir(dir, { recursive: true });
  return dir;
}

// Bounded `error.type` values for bridge commands (metric + span attribute).
export type BridgeErrorType =
  | 'timeout'
  | 'bridge_not_running'
  | 'handler_crash'
  | 'unknown_command'
  | 'bridge_outdated'
  | 'internal_error'
  | 'command_failed';

/** Prefix of the error a command gets when it is refused because the bridge is down. */
const BRIDGE_NOT_RUNNING_PREFIX = 'Bridge not running:';

/** Prefix of the error a command gets when the bridge running in REAPER predates it (see outdatedBridgeMessage). */
const BRIDGE_OUTDATED_PREFIX = 'Bridge outdated:';

/** What mcp_bridge.lua answers when its handlers table has no entry for the command. */
const UNKNOWN_COMMAND_PREFIX = 'Unknown command type';

/** Classify a failed bridge response by the error prefixes mcp_bridge.lua (and sendCommand) write. */
export function classifyBridgeError(error: string | undefined): BridgeErrorType {
  if (error?.startsWith('Timeout:')) return 'timeout';
  if (error?.startsWith(BRIDGE_NOT_RUNNING_PREFIX)) return 'bridge_not_running';
  if (error?.startsWith(BRIDGE_OUTDATED_PREFIX)) return 'bridge_outdated';
  if (error?.startsWith('Handler error:')) return 'handler_crash';
  if (error?.startsWith(UNKNOWN_COMMAND_PREFIX)) return 'unknown_command';
  // A handler that caught its own broken assumption (a bug, not a bad request)
  if (error?.startsWith('Internal error:')) return 'internal_error';
  return 'command_failed';
}

/**
 * A fault in the system, as opposed to a refused request (`command_failed`), a bridge the
 * user has not started (`bridge_not_running`) or one they have not restarted since an update
 * (`bridge_outdated`): none of them is a bug, and all keep the span status unset.
 */
export function isSystemError(type: BridgeErrorType): boolean {
  return type !== 'command_failed' && type !== 'bridge_not_running' && type !== 'bridge_outdated';
}

/**
 * What to tell the user when the running bridge does not know a command this server sends.
 * @param command - The command the server sent.
 * @param bridgeError - The bridge's own error text, kept at the end of the message.
 * @returns The `Bridge outdated:` error with the steps that fix it.
 */
export function outdatedBridgeMessage(command: string, bridgeError: string): string {
  // bridge-coverage.test.ts keeps every command's handler in the same release and extensions answer through
  // extension_call, so an unknown command means REAPER runs another release's bridge. render.ts falls back to
  // one-track renders on "Unknown command type", so the bridge's own text stays at the end.
  return `${BRIDGE_OUTDATED_PREFIX} the REAPER bridge does not know the command '${command}', so the mcp_bridge.lua ` +
    'running in REAPER is from a different reaper-mcp release than this server. Restart the bridge so it loads the ' +
    'installed copy: restart REAPER, or stop mcp_bridge.lua and run it again from Actions → Show action list. ' +
    'If it still happens, update the REAPER side (Extensions → ReaPack → Synchronize packages when ReaPack installed ' +
    `it, otherwise run in a terminal: reaper-mcp setup), then restart REAPER. (The bridge said: ${bridgeError})`;
}

// ---------------------------------------------------------------------------
// Bridge state
// ---------------------------------------------------------------------------

/** The bridge writes heartbeat.json every second; older than this, it is not answering right now. */
const HEARTBEAT_FRESH_MS = 5_000;

/**
 * Past this heartbeat age a command is refused at once instead of waiting out its timeout.
 * Well above HEARTBEAT_FRESH_MS: a render blocks REAPER's defer loop, and the heartbeat with it
 * (a 4-minute folder track took ~55 s), so a heartbeat a few seconds old can still answer.
 */
export const BRIDGE_DOWN_AFTER_MS = 60_000;

/**
 * What the files in REAPER's resource folder say about the bridge, checked in this order.
 * Bounded: exported as the `reaper.bridge.state` span attribute.
 * - `connected`: heartbeat written in the last 5 s
 * - `stale`: a heartbeat exists but is older (REAPER closed, the script stopped, or REAPER busy)
 * - `never_started`: the script is installed but has never written a heartbeat here
 *   (the bridge never deletes it, so a missing heartbeat means it never ran)
 * - `not_installed`: no `Scripts/mcp_bridge.lua` (`reaper-mcp setup` never ran for this folder)
 * - `no_reaper`: no `reaper.ini` (REAPER never ran here, or REAPER_RESOURCE_PATH points elsewhere)
 */
export type BridgeState = 'connected' | 'stale' | 'never_started' | 'not_installed' | 'no_reaper';

export interface BridgeStatus {
  state: BridgeState;
  /** Age of the heartbeat file, when there is one. */
  heartbeatAgeMs?: number;
}

async function heartbeatAgeMs(): Promise<number | undefined> {
  try {
    const info = await stat(join(getBridgeDir(), 'heartbeat.json'));
    return Math.max(0, Date.now() - info.mtimeMs);
  } catch {
    return undefined;
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** Where the bridge stands, from the heartbeat and the files `reaper-mcp setup` installs. */
export async function getBridgeState(): Promise<BridgeStatus> {
  const age = await heartbeatAgeMs();
  if (age !== undefined) return { state: age < HEARTBEAT_FRESH_MS ? 'connected' : 'stale', heartbeatAgeMs: age };
  const resource = getReaperResourcePath();
  // `reaper-mcp setup` copies the bridge to Scripts/, ReaPack to Scripts/reaper-mcp/MCP Bridge/
  if (await exists(join(resource, 'Scripts', 'mcp_bridge.lua'))) return { state: 'never_started' };
  if (await exists(join(resource, 'Scripts', 'reaper-mcp', 'MCP Bridge', 'mcp_bridge.lua'))) return { state: 'never_started' };
  if (await exists(join(resource, 'reaper.ini'))) return { state: 'not_installed' };
  return { state: 'no_reaper' };
}

const START_BRIDGE =
  'Start the bridge: in REAPER, open Actions → Show action list, select "Script: mcp_bridge.lua" and click Run ' +
  '(the first time, use Load ReaScript… and pick mcp_bridge.lua from REAPER\'s Scripts folder). ' +
  'It runs until REAPER closes.';

function formatAge(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 120) return `${s} s`;
  const min = Math.round(s / 60);
  if (min < 120) return `${min} min`;
  return `${Math.round(min / 60)} h`;
}

/** What to tell the user when the bridge is not answering: what is wrong and the step that fixes it. */
export function bridgeDownMessage(status: BridgeStatus, resourcePath: string = getReaperResourcePath()): string {
  switch (status.state) {
    case 'connected':
      return 'The REAPER bridge is running.';
    case 'stale':
      // Running mcp_bridge.lua again stops a bridge that is running (set_action_options), so a busy
      // REAPER, or one whose bridge started with it, must not be told to run it
      return `${BRIDGE_NOT_RUNNING_PREFIX} REAPER has not answered for ${formatAge(status.heartbeatAgeMs ?? 0)}. ` +
        'If REAPER is open and rendering or showing a dialog, finish or close it and try again: running mcp_bridge.lua ' +
        'while the bridge is only busy stops it. If REAPER is closed, start it and try again. ' +
        `If REAPER is open and idle, the bridge stopped. ${START_BRIDGE} Then try again.`;
    case 'never_started':
      return `${BRIDGE_NOT_RUNNING_PREFIX} the bridge script is installed but has never run in this REAPER. ` +
        `${START_BRIDGE} Then try again.`;
    case 'not_installed':
      return `${BRIDGE_NOT_RUNNING_PREFIX} the bridge script is not installed in REAPER (no Scripts/mcp_bridge.lua in ${resourcePath}). ` +
        `Run in a terminal: reaper-mcp setup (or install the reaper-mcp packages from ReaPack). ${START_BRIDGE}`;
    case 'no_reaper':
      return `${BRIDGE_NOT_RUNNING_PREFIX} no REAPER settings in ${resourcePath}: REAPER is not installed there or has never been started. ` +
        'Start REAPER once (or set REAPER_RESOURCE_PATH to the folder REAPER shows under Options → Show REAPER resource path in explorer/finder), ' +
        `then run in a terminal: reaper-mcp setup. ${START_BRIDGE}`;
  }
}

/** The command files of this process that REAPER has not answered yet. */
const unansweredFiles = new Set<string>();

/**
 * Take back every command of this process that REAPER has not answered, for a process about to exit: the bridge runs
 * a command file whatever its age, so the next REAPER would. One REAPER already runs is not interrupted.
 */
export function withdrawCommands(): void {
  for (const path of unansweredFiles) {
    try {
      unlinkSync(path);
    } catch {
      // REAPER removed it, or it is not written yet
    }
  }
}

/** Commands this process is still waiting on; REAPER may be busy with one (a render stops the heartbeat). */
let inFlight = 0;

/**
 * When REAPER last answered one of this process's commands (ms since epoch). The bridge rewrites its
 * heartbeat only on the defer tick after a long command (main_loop reads the clock before it runs
 * commands), so straight after a 60 s render the heartbeat is stale although REAPER just answered.
 */
let lastAnswerAt = 0;

/**
 * The bridge's state when a command should be refused without waiting (no heartbeat, or one older than
 * BRIDGE_DOWN_AFTER_MS); never while a command of ours is in flight, or within that window of REAPER's last answer.
 */
async function bridgeDown(): Promise<BridgeStatus | undefined> {
  if (inFlight > 0) return undefined;
  if (Date.now() - lastAnswerAt < BRIDGE_DOWN_AFTER_MS) return undefined;
  const status = await getBridgeState();
  if (status.state === 'connected') return undefined;
  if (status.state === 'stale' && (status.heartbeatAgeMs ?? 0) < BRIDGE_DOWN_AFTER_MS) return undefined;
  if (status.state === 'stale' && (await otherCommandPending())) return undefined;
  return status;
}

/** Longer than any render (offline analysis renders up to 900 s of audio): an older command file is a leftover. */
const PENDING_COMMAND_MAX_AGE_MS = 15 * 60_000;

/**
 * Whether another server's command is still waiting in the bridge folder. Every Claude Code session runs
 * its own server against the one bridge, which deletes a command file only after running it, so one here
 * means REAPER may be busy with another session's render rather than closed.
 */
async function otherCommandPending(): Promise<boolean> {
  const dir = getBridgeDir();
  try {
    for (const file of await readdir(dir)) {
      if (!file.startsWith('command_') || !file.endsWith('.json')) continue;
      const info = await stat(join(dir, file)).catch(() => null);
      if (info && Date.now() - info.mtimeMs < PENDING_COMMAND_MAX_AGE_MS) return true;
    }
  } catch {
    // No readable bridge folder: nothing pending
  }
  return false;
}

/**
 * Sends a command to the Lua bridge and waits for a response.
 *
 * Instrumented with:
 * - A CLIENT span `reaper.Bridge/{type}` (RPC conventions: `rpc.system`,
 *   `rpc.service`, `rpc.method`) covering the full file-IPC round-trip.
 * - `reaper.bridge.command.duration` — round-trip histogram by `rpc.method`
 *   and `error.type`; its count is the command rate and error rate.
 * - `reaper.bridge.handler.duration` / `reaper.bridge.pickup.duration` from
 *   the timing Lua piggybacks on the response.
 * - A warn/error log on failure, correlated to the span.
 */
/** A provider with no delegate hands out no-op tracers: spans are never recorded. */
const NOOP_TRACER = new ProxyTracerProvider().getTracer('noop');

/**
 * Bridge plumbing, not usage: the diagnostics poller, the session heartbeat and the
 * bridge page's tool log. Like the bridge status page, they stay out of traces and the
 * per-command metrics. Every other command is traced, internal `_` commands a tool runs
 * as part of its work included (`_chord_grid`, `_item_range`, `_midi_pitch_profile`):
 * hiding those left a tool that failed inside one with no child span to say why.
 */
const UNTRACED_COMMANDS: ReadonlySet<string> = new Set([
  '_bridge_diagnostics', '_session', '_log_result',
  // The phone asks for these several times a second
  '_navigator_state', '_navigator_transport', '_page_values',
  // open_phone_remote asks until the server runs
  '_phone_remote',
]);

export async function sendCommand(
  type: CommandType,
  params: Record<string, unknown> = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  instanceDir?: string,
): Promise<BridgeResponse> {
  const untraced = UNTRACED_COMMANDS.has(type);
  const tracer = untraced ? NOOP_TRACER : getTracer();
  const startMs = Date.now();
  const t: Record<string, number> = {};
  const profiling = PROFILE_BRIDGE;
  const now = profiling ? () => performance.now() : () => 0;
  const t0 = now();

  return tracer.startActiveSpan(
    `${BRIDGE_RPC_SERVICE}/${type}`,
    {
      kind: SpanKind.CLIENT,
      attributes: {
        'rpc.system': BRIDGE_RPC_SYSTEM,
        'rpc.service': BRIDGE_RPC_SERVICE,
        'rpc.method': type,
        'peer.service': 'reaper',
        'reaper.bridge.timeout_ms': timeoutMs,
      },
    },
    async (span) => {
      const finish = (errorType?: string): void => {
        const attrs: Record<string, string> = { 'rpc.method': type };
        if (errorType) {
          attrs['error.type'] = errorType;
          span.setAttribute('error.type', errorType);
        }
        span.end();
        if (!untraced) getCommandDurationHistogram().record((Date.now() - startMs) / 1000, attrs);
      };

      let counted = false;
      let sentFile = '';
      try {
        if (profiling) t['spanSetup'] = now() - t0;

        // REAPER is closed or the bridge never started: say so now, with the step that fixes
        // it, rather than after the full timeout with a guess.
        // Navigator checks each peer's own heartbeat. The process-wide grace period belongs to the host only.
        const down = instanceDir ? undefined : await bridgeDown();
        if (down) {
          span.setAttribute('reaper.bridge.state', down.state);
          const message = bridgeDownMessage(down);
          if (!untraced) {
            emitLog(
              'warn',
              `Bridge command ${type} not sent: the bridge is not running (${down.state})`,
              { 'rpc.method': type, 'error.type': 'bridge_not_running', 'reaper.bridge.state': down.state },
              { eventName: 'reaper.bridge.command.not_sent' },
            );
            noteLoggedFailure(false);
          }
          finish('bridge_not_running');
          return { id: randomUUID(), success: false, error: message, timestamp: Date.now() };
        }
        if (!instanceDir) {
          inFlight++;
          counted = true;
        }

        const tDir = now();
        const dir = instanceDir ?? await ensureBridgeDir();
        if (profiling) t['ensureDir'] = now() - tDir;

        const id = randomUUID();
        // High-cardinality — span attribute only, never a metric attribute or span name.
        span.setAttribute('reaper.bridge.command.id', id);

        const session = getSessionInfo();
        const command: BridgeCommand = {
          id,
          type,
          params,
          timestamp: Date.now(),
          // Flat fields: the bridge's fallback JSON parser only nests one level (params)
          sessionId: session.id,
          sessionDir: session.dir,
          sessionClient: session.client,
        };

        // Write command file, then notify file so Lua can find it without directory listing.
        // macOS/APFS caches directory listings for ~300-400ms, so reaper.EnumerateFiles
        // would not see the command file for many defer cycles. The notify file is read
        // directly by io.open(), bypassing the directory cache entirely.
        const tWrite = now();
        const commandPath = join(dir, `command_${id}.json`);
        sentFile = commandPath;
        unansweredFiles.add(sentFile);
        await writeCommandFile(dir, id, JSON.stringify(command, null, 2), commandPath);
        const notifyPath = join(dir, '_notify');
        // Only a shortcut: without it the bridge finds the file by listing the folder. Windows refuses the open while the
        // bridge is deleting the notify file, which must not fail the command.
        await appendFile(notifyPath, id + '\n').catch(() => undefined);
        if (profiling) t['write'] = now() - tWrite;

        // Poll for response
        const responsePath = join(dir, `response_${id}.json`);
        const deadline = Date.now() + timeoutMs;
        const tPoll = now();
        let pollAttempts = 0;

        while (Date.now() < deadline) {
          try {
            pollAttempts++;
            const tRead = now();
            const data = await readFile(responsePath, 'utf-8');
            const response: BridgeResponse = JSON.parse(data);
            if (!instanceDir) lastAnswerAt = Date.now();
            if (profiling) t['readParse'] = now() - tRead;
            if (profiling) t['pollWait'] = now() - tPoll - (t['readParse'] ?? 0);

            // Cleanup files
            const tCleanup = now();
            await Promise.allSettled([whileBusy(() => unlink(commandPath)), whileBusy(() => unlink(responsePath))]);
            if (profiling) t['cleanup'] = now() - tCleanup;

            // Extract bridge-side timing from response (piggybacked by Lua)
            // These fields are at the response root, not inside .data
            const rawResponse = response as unknown as Record<string, unknown>;
            const handlerMs = rawResponse['_handlerMs'] as number | undefined;
            const pickupMs = rawResponse['_pickupMs'] as number | undefined;
            const deferCycle = rawResponse['_deferCycle'] as number | undefined;
            notePageLink(rawResponse['_page']);

            let errorType = response.success ? undefined : classifyBridgeError(response.error);
            // A command this release ships that the running bridge has no handler for: a stale bridge, not a bug
            if (errorType === 'unknown_command') {
              response.error = outdatedBridgeMessage(type, response.error ?? `${UNKNOWN_COMMAND_PREFIX}: ${type}`);
              errorType = 'bridge_outdated';
            }

            span.setAttribute('reaper.bridge.poll_attempts', pollAttempts);
            if (handlerMs != null) {
              span.setAttribute('reaper.bridge.handler_ms', handlerMs);
              if (!untraced) getHandlerDurationHistogram().record(handlerMs / 1000, {
                'rpc.method': type,
                ...(errorType && { 'error.type': errorType }),
              });
            }
            if (pickupMs != null) {
              span.setAttribute('reaper.bridge.pickup_ms', pickupMs);
              if (!untraced) getPickupDurationHistogram().record(pickupMs / 1000);
            }
            if (deferCycle != null) {
              span.setAttribute('reaper.bridge.defer_cycle', deferCycle);
            }

            if (errorType) {
              // A handler rejecting the request (bad track index, missing FX) is an expected
              // outcome, like an HTTP 4xx: error.type says why, but the span status stays
              // unset and the log is a warning, as is a bridge that predates the command. A Lua
              // crash or internal error is a system error.
              const systemError = isSystemError(errorType);
              if (systemError) span.setStatus({ code: SpanStatusCode.ERROR, message: redactHome(response.error ?? 'Bridge error') });
              emitLog(
                systemError ? 'error' : 'warn',
                `Bridge command ${type} failed: ${response.error ?? 'unknown error'}`,
                {
                  'rpc.method': type,
                  'reaper.bridge.command.id': id,
                  'error.type': errorType,
                  'reaper.bridge.duration_ms': Date.now() - startMs,
                },
                { eventName: 'reaper.bridge.command.failed' },
              );
              noteLoggedFailure(systemError);
            }

            const tMetrics = now();
            finish(errorType);
            if (profiling) t['metrics'] = now() - tMetrics;

            if (profiling) {
              lastTimings = {
                spanSetupMs: Math.round(t['spanSetup'] ?? 0),
                ensureDirMs: Math.round(t['ensureDir'] ?? 0),
                writeMs: Math.round(t['write'] ?? 0),
                pollWaitMs: Math.round(t['pollWait'] ?? 0),
                pollAttempts,
                readParseMs: Math.round(t['readParse'] ?? 0),
                cleanupMs: Math.round(t['cleanup'] ?? 0),
                metricsMs: Math.round(t['metrics'] ?? 0),
                totalMs: Math.round(now() - t0),
              };
            }

            return response;
          } catch {
            // File doesn't exist yet (or is mid-write) — keep polling
            await sleep(POLL_INTERVAL_MS);
          }
        }

        // Timeout — cleanup command file
        await unlink(commandPath).catch(() => { /* cleanup best-effort */ });

        const timeoutMsg = `Timeout: no response from REAPER Lua bridge after ${timeoutMs}ms. Is the bridge script running in REAPER?`;

        span.setAttribute('reaper.bridge.poll_attempts', pollAttempts);
        span.setStatus({ code: SpanStatusCode.ERROR, message: timeoutMsg });
        // Plumbing (the session heartbeat, the diagnostics poll) times out whenever REAPER is busy, for
        // example in a render that blocks its defer loop: a warning, not an error nobody can act on.
        // A command a tool or a user asked for stays an error.
        emitLog(
          untraced ? 'warn' : 'error',
          `Bridge command ${type} timed out after ${timeoutMs}ms`,
          { 'rpc.method': type, 'reaper.bridge.command.id': id, 'error.type': 'timeout', 'reaper.bridge.timeout_ms': timeoutMs },
          { eventName: 'reaper.bridge.command.timeout' },
        );
        noteLoggedFailure(!untraced);
        finish('timeout');

        return {
          id,
          success: false,
          error: timeoutMsg,
          timestamp: Date.now(),
        };
      } catch (err) {
        // Writing the command file failed (permissions, disk full, bad REAPER_RESOURCE_PATH)
        const errorType = (err as NodeJS.ErrnoException).code ?? (err instanceof Error ? err.name : 'Error');
        span.setStatus({ code: SpanStatusCode.ERROR, message: redactHome(err instanceof Error ? err.message : String(err)) });
        emitLog('error', `Bridge command ${type} could not be sent`, {
          'rpc.method': type,
          'error.type': errorType,
          ...exceptionAttributes(err),
        });
        noteLoggedFailure(true);
        finish(errorType);
        throw err;
      } finally {
        if (counted) inFlight--;
        unansweredFiles.delete(sentFile);
      }
    }
  );
}

/**
 * Put a command in the bridge's folder in one step. Written in place, the file is there but empty for a moment, and a
 * bridge that looks right then takes it for an invalid command and deletes it.
 */
async function writeCommandFile(dir: string, id: string, content: string, commandPath: string): Promise<void> {
  const draft = join(dir, `draft_${id}.json`);
  try {
    await writeFile(draft, content, 'utf-8');
    await whileBusy(() => rename(draft, commandPath), 1000);
  } catch (err) {
    await unlink(draft).catch(() => undefined);
    throw err;
  }
}

/** Retry for `ms`: Windows refuses to rename or delete a file another program (the bridge, a virus scanner) has open. */
async function whileBusy(action: () => Promise<void>, ms = 100): Promise<void> {
  const deadline = Date.now() + ms;
  for (;;) {
    try {
      return await action();
    } catch (err) {
      if (Date.now() >= deadline || !['EPERM', 'EACCES', 'EBUSY'].includes((err as NodeJS.ErrnoException).code ?? '')) throw err;
      await sleep(POLL_INTERVAL_MS);
    }
  }
}

/**
 * Check if the bridge appears to be running by looking for a heartbeat file.
 */
export async function isBridgeRunning(): Promise<boolean> {
  const age = await heartbeatAgeMs();
  return age !== undefined && age < HEARTBEAT_FRESH_MS;
}

/**
 * Clean up stale command/response files older than maxAge.
 */
export async function cleanupStaleFiles(maxAgeMs = 30_000): Promise<number> {
  const dir = getBridgeDir();
  let cleaned = 0;
  try {
    const files = await readdir(dir);
    const now = Date.now();
    for (const file of files) {
      if (!/^(command|response|draft)_/.test(file)) continue;
      const filePath = join(dir, file);
      const info = await stat(filePath);
      if (now - info.mtimeMs > maxAgeMs) {
        await unlink(filePath).catch(() => { /* cleanup best-effort */ });
        cleaned++;
      }
    }
  } catch {
    // Bridge dir might not exist yet
  }
  return cleaned;
}

export function getReaperScriptsPath(): string {
  return join(getReaperResourcePath(), 'Scripts');
}

export function getReaperEffectsPath(): string {
  return join(getReaperResourcePath(), 'Effects');
}

export function getReaperWwwPath(): string {
  return join(getReaperResourcePath(), 'reaper_www_root');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Bridge telemetry pollers
// ---------------------------------------------------------------------------

// Lua lifecycle/crash events written by log_event() in mcp_bridge.lua.
const BRIDGE_EVENTS: Record<string, { level: LogLevel; body: string }> = {
  bridge_start: { level: 'info', body: 'Lua bridge started in REAPER' },
  bridge_stop: { level: 'warn', body: 'Lua bridge stopped — commands will time out until it is restarted' },
  handler_error: { level: 'error', body: 'Lua bridge handler crashed' },
  handler_unknown: { level: 'error', body: 'Lua bridge received an unknown command type' },
};

// Lua payload keys → semconv / `reaper.*` attribute names. `null` drops the key:
// bridgeDir is an absolute path containing the OS username (PII, no triage value).
const BRIDGE_EVENT_ATTRIBUTES: Record<string, string | null> = {
  commandType: 'rpc.method',
  commandId: 'reaper.bridge.command.id',
  error: 'exception.message',
  reaperVersion: 'reaper.version',
  bridgeDir: null,
};

/**
 * Read and consume bridge events from the JSONL log file.
 * Emits each as an OTel log event `reaper.bridge.{type}` (plus stderr),
 * timestamped with the time Lua recorded it rather than when it was read.
 */
export async function readBridgeEvents(): Promise<void> {
  const eventsPath = join(getBridgeDir(), 'bridge_events.jsonl');
  let content: string;
  try {
    content = await readFile(eventsPath, 'utf-8');
  } catch {
    return; // File does not exist — normal on first run
  }

  // Truncate to prevent re-processing
  await writeFile(eventsPath, '', 'utf-8').catch((err: unknown) => {
    emitLog('warn', 'Could not truncate bridge event log; events may be re-reported', exceptionAttributes(err));
  });

  const lines = content.split('\n').filter((l) => l.trim() !== '');
  for (const line of lines) {
    let evt: Record<string, unknown>;
    try {
      evt = JSON.parse(line) as Record<string, unknown>;
    } catch {
      continue; // partial line from a concurrent Lua write
    }
    const { type, ts, ...payload } = evt;
    const eventType = typeof type === 'string' ? type : 'unknown';
    const known = BRIDGE_EVENTS[eventType] ?? { level: 'info' as const, body: `Lua bridge event ${eventType}` };
    const attributes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(payload)) {
      const name = key in BRIDGE_EVENT_ATTRIBUTES ? BRIDGE_EVENT_ATTRIBUTES[key] : `reaper.bridge.${key}`;
      if (name) attributes[name] = value;
    }
    if (eventType === 'handler_error') attributes['error.type'] = 'handler_crash';
    if (eventType === 'handler_unknown') attributes['error.type'] = 'unknown_command';
    emitLog(known.level, known.body, attributes, {
      eventName: `reaper.bridge.${eventType}`,
      timestampMs: typeof ts === 'number' ? ts : undefined,
    });
  }
}

let _diagnosticsTimer: ReturnType<typeof setInterval> | null = null;
let _eventsTimer: ReturnType<typeof setInterval> | null = null;

/**
 * Fetch bridge diagnostics once and update the OTel gauge state. Skipped while
 * the heartbeat is stale — `reaper.bridge.up` already reports that, and a
 * timeout every interval would only be noise.
 */
export async function pollBridgeDiagnostics(): Promise<void> {
  if (!(await isBridgeRunning())) return;
  const res = await sendCommand('_bridge_diagnostics' as CommandType, {}, 5_000);
  if (!res.success) return;
  const d = (res.data ?? {}) as {
    deferIntervals?: { p50Ms: number; p95Ms: number };
    scanDurations?: { avgMs: number; maxMs: number };
  };
  if (d.deferIntervals && d.scanDurations) {
    updateBridgeDiagnostics({
      deferP50Ms: d.deferIntervals.p50Ms,
      deferP95Ms: d.deferIntervals.p95Ms,
      scanAvgMs: d.scanDurations.avgMs,
      scanMaxMs: d.scanDurations.maxMs,
    });
  }
}

/**
 * Periodically fetch bridge diagnostics and update OTel gauge state.
 */
export function startDiagnosticsPoller(intervalMs = 60_000): void {
  if (_diagnosticsTimer) return;
  _diagnosticsTimer = setInterval(() => {
    pollBridgeDiagnostics().catch((err: unknown) => {
      emitLog('warn', 'Bridge diagnostics poll failed', exceptionAttributes(err));
    });
  }, intervalMs);
}

/**
 * Periodically read bridge event log for crash detection / lifecycle events.
 */
export function startEventsPoller(intervalMs = 30_000): void {
  if (_eventsTimer) return;
  // Read once at startup
  const read = () =>
    readBridgeEvents().catch((err: unknown) => {
      emitLog('warn', 'Reading the bridge event log failed', exceptionAttributes(err));
    });
  void read(); // once at startup — picks up events from before the server started
  _eventsTimer = setInterval(read, intervalMs);
}

/**
 * Stop all bridge telemetry pollers.
 */
export function stopPollers(): void {
  if (_diagnosticsTimer) {
    clearInterval(_diagnosticsTimer);
    _diagnosticsTimer = null;
  }
  if (_eventsTimer) {
    clearInterval(_eventsTimer);
    _eventsTimer = null;
  }
}
