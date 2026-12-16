import { execFile } from 'node:child_process';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { join, win32 } from 'node:path';
import { platform } from 'node:os';
import { AUTOSTART_MARKER } from './cli.js';
import type { BridgeStatus } from './bridge.js';

/**
 * How far each server start got with setup, as closed values for the startup span (usage telemetry keeps
 * them: ALLOWED_SPAN_ATTRIBUTES). `reaper.bridge.state` alone can't tell why a bridge is down: `stale`
 * covers both "REAPER is closed" (often just a Claude Code session with no music in it) and "REAPER is
 * open but the bridge stopped" (a setup gap), and nothing said whether the bridge starts with REAPER or
 * whether the audio sidecar is there.
 */

/** How long ago the bridge last wrote its heartbeat, in ranges coarse enough to say nothing about a person. */
export type HeartbeatAge = '<1m' | '1m-1h' | '1h-1d' | '1d-7d' | '>7d';

export function heartbeatAgeBucket(ms: number): HeartbeatAge {
  const min = 60_000;
  if (ms < min) return '<1m';
  if (ms < 60 * min) return '1m-1h';
  if (ms < 24 * 60 * min) return '1h-1d';
  if (ms < 7 * 24 * 60 * min) return '1d-7d';
  return '>7d';
}

/**
 * Whether a REAPER process is running: `pgrep` on macOS and Linux, `tasklist` on Windows.
 * Undefined when that could not be found out (no pgrep, or it took longer than `timeoutMs`).
 */
export function isReaperProcessRunning(timeoutMs = 2000): Promise<boolean | undefined> {
  const win = platform() === 'win32';
  const [cmd, args] = win ? ['tasklist', ['/FI', 'IMAGENAME eq reaper.exe', '/NH']] : ['pgrep', ['-xi', 'reaper']];
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, windowsHide: true }, (err, stdout) => {
      if (win) return resolve(err ? undefined : /reaper\.exe/i.test(String(stdout)));
      if (!err) return resolve(true);
      // pgrep exits 1 when nothing matches; anything else (missing, killed by the timeout) is unknown
      resolve(Number((err as { code?: unknown }).code) === 1 ? false : undefined);
    });
  });
}

/**
 * Whether a REAPER command line names another resource folder with `-cfgfile <folder>/reaper.ini` (an instance, a
 * portable setup, a plug-in scan of either). False whenever that is not certain: it may be this one.
 */
export function usesOtherResourcePath(commandLine: string, resourcePath: string): boolean {
  const named = /"?-cfgfile"?\s+(?:"([^"]+)"|(\S+))/i.exec(commandLine);
  const ini = named?.[1] ?? named?.[2];
  // Only a full path to an .ini is sure to be another folder: no drive, or cut at a space, may still be this one
  if (!ini || !/^(?:[a-z]:[\\/]|\\\\).*\.ini$/i.test(ini)) return false;
  const running = win32.dirname(ini);
  try {
    // A short name (C:\PROGRA~1) or a mapped drive has the same real path
    if (realpathSync.native(running).toLowerCase() === realpathSync.native(resourcePath).toLowerCase()) return false;
    // A network path to this computer (\\localhost\C$) does not, but it is the same folder on the same disk
    const [a, b] = [statSync(running, { bigint: true }), statSync(resourcePath, { bigint: true })];
    return a.dev !== b.dev || a.ino !== b.ino;
  } catch {
    // Not there, or a mapped drive an elevated setup does not see: two names can still be one folder
    return false;
  }
}

/**
 * Whether a REAPER that uses this resource folder is running, so that its ini files must not be edited. On Windows
 * the command lines tell REAPERs apart; elsewhere, or when they cannot be listed, any running REAPER counts.
 */
export async function isReaperUsing(
  resourcePath: string, timeoutMs = 2000, list = listReaperCommandLines,
): Promise<boolean | undefined> {
  if (platform() !== 'win32') return isReaperProcessRunning(timeoutMs);
  const lines = await list(timeoutMs);
  if (!lines) return isReaperProcessRunning(timeoutMs);
  return lines.some((line) => !usesOtherResourcePath(line, resourcePath));
}

/** The command line of every reaper.exe ('' when Windows hides it), or undefined when they cannot be listed. */
export function listReaperCommandLines(timeoutMs: number): Promise<string[] | undefined> {
  // "> " marks each process, so one whose command line is hidden (another user, elevated) still counts
  // UTF-8, else a folder such as C:\Users\Jüri arrives garbled and looks like another one
  const script = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Process -Filter \"Name='reaper.exe'\" | ForEach-Object { '> ' + $_.CommandLine }";
  return new Promise((resolve) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { timeout: timeoutMs, windowsHide: true }, (err, stdout) => {
      resolve(err ? undefined : String(stdout).split(/\r?\n/).filter((l) => l.startsWith('>')).map((l) => l.slice(1).trim()));
    });
  });
}

/** Whether REAPER's Scripts/__startup.lua holds the block that starts the bridge with REAPER. */
export function autostartInstalled(scriptsDir: string): boolean {
  try {
    return readFileSync(join(scriptsDir, '__startup.lua'), 'utf-8').includes(AUTOSTART_MARKER);
  } catch {
    return false;
  }
}

export interface SetupHealth {
  status: BridgeStatus;
  /** isReaperProcessRunning(); only looked up when the bridge did not answer */
  reaperRunning?: boolean;
  autostart: boolean;
  sidecarInstalled: boolean;
}

/**
 * The startup span's setup attributes. Each is set only where it means something:
 * - `reaper.sidecar.installed`: always
 * - `reaper.bridge.autostart`: when the bridge is installed (connected, stale, never_started)
 * - `reaper.app.running`: when the bridge did not answer, so `stale` + false is "REAPER closed" and
 *   `stale` + true is "REAPER open, bridge stopped"
 * - `reaper.bridge.heartbeat_age`: when the heartbeat is stale
 */
export function setupHealthAttributes(h: SetupHealth): Record<string, string | boolean> {
  const attrs: Record<string, string | boolean> = { 'reaper.sidecar.installed': h.sidecarInstalled };
  const { state, heartbeatAgeMs } = h.status;
  if (state === 'connected' || state === 'stale' || state === 'never_started') attrs['reaper.bridge.autostart'] = h.autostart;
  if (state !== 'connected' && h.reaperRunning !== undefined) attrs['reaper.app.running'] = h.reaperRunning;
  if (state === 'stale' && heartbeatAgeMs !== undefined) attrs['reaper.bridge.heartbeat_age'] = heartbeatAgeBucket(heartbeatAgeMs);
  return attrs;
}
