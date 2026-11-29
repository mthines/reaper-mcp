import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, realpathSync, statSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';
import { getReaperResourcePath } from './bridge.js';
import { HARNESSES, connectHarness, detectHarnesses, parseHarnessFlag, realEnv } from './harnesses.js';
import {
  appCopyIsStale,
  bridgeAlive,
  buildAppCopy,
  createInstanceFiles,
  instancesRoot,
  launchCommand,
  listInstances,
  readInstance,
  removeInstance,
  saveInstance,
  serverSpecFor,
  validateInstanceName,
  type InstanceInfo,
} from './instance.js';
import { createUi } from './terminal-ui.js';

/** Everything `reaper-mcp instance` does to the machine, so a test can run the command without a REAPER */
export interface InstanceDeps {
  mainResource: string;
  /** Install the bridge into the instance: `reaper-mcp setup` with the instance's resource folder and port */
  runSetup(info: InstanceInfo): boolean;
  /** macOS: the REAPER.app to copy; elsewhere the reaper executable. Null when none is found */
  findReaper(): string | null;
  runner(bin: string, args: string[]): void;
  /** Start the instance's REAPER (returns right away) */
  launch(bin: string, args: string[], detached: boolean): void;
  mtimeMs(path: string): number | null;
  os: NodeJS.Platform;
  log(line: string): void;
}

const ui = createUi();

function findReaper(os: NodeJS.Platform): string | null {
  const fromEnv = process.env['REAPER_APP'];
  if (fromEnv) return existsSync(fromEnv) ? fromEnv : null;
  const candidates =
    os === 'darwin'
      ? ['/Applications/REAPER.app', join(homedir(), 'Applications', 'REAPER.app')]
      : os === 'win32'
        ? ['C:\\Program Files\\REAPER (x64)\\reaper.exe', 'C:\\Program Files\\REAPER\\reaper.exe']
        : ['/opt/REAPER/reaper', '/usr/local/bin/reaper', '/usr/bin/reaper'];
  return candidates.find((c) => existsSync(c)) ?? null;
}

export function realInstanceDeps(): InstanceDeps {
  const os = platform();
  return {
    mainResource: getReaperResourcePath(),
    runSetup: (info) => {
      const r = spawnSync(process.execPath, [realpathSync(process.argv[1]), 'setup', '--no-init'], {
        env: { ...process.env, REAPER_RESOURCE_PATH: info.resourcePath, REAPER_WEB_PORT: String(info.port), REAPER_MCP_SKIP_SIDECAR_OFFER: '1' },
        encoding: 'utf-8',
      });
      if (r.status !== 0) console.error(`${r.stdout ?? ''}${r.stderr ?? ''}`);
      return r.status === 0;
    },
    findReaper: () => findReaper(os),
    runner: (bin, args) => void execFileSync(bin, args, { stdio: 'pipe' }),
    launch: (bin, args, detached) => {
      const child = spawn(bin, args, { detached, stdio: 'ignore' });
      child.on('error', () => undefined);
      child.unref();
    },
    mtimeMs: (path) => {
      try {
        return statSync(path).mtimeMs;
      } catch {
        return null;
      }
    },
    os,
    log: (line) => console.log(line),
  };
}

function flagValue(args: string[], flag: string): string | undefined {
  const i = args.findIndex((a) => a === flag || a.startsWith(`${flag}=`));
  if (i < 0) return undefined;
  return args[i].includes('=') ? args[i].split('=')[1] : args[i + 1];
}

const USAGE = `Usage: reaper-mcp instance <command>

  create <name> [--port N] [--visible]   make a second REAPER (own settings, bridge and status page port)
  start <name> [project.rpp]             start it, optionally with a project
  stop <name>                            ask it to quit (macOS; elsewhere quit it from its window)
  connect <name> [--harness claude,...]  let your agent use it as the "reaper-<name>" server
  list                                   the instances, their port and whether their bridge answers
  remove <name>                          delete an instance's folder (it must not be running)`;

/** `reaper-mcp instance …`. Returns the exit code. */
export async function instanceCommand(args: string[], deps: InstanceDeps = realInstanceDeps()): Promise<number> {
  const [sub, ...rest] = args;
  const say = deps.log;
  try {
    switch (sub) {
      case 'create':
        return create(rest, deps);
      case 'start':
        return start(rest, deps);
      case 'stop':
        return stop(rest, deps);
      case 'connect':
        return connect(rest, deps);
      case 'list':
        return list(deps);
      case 'remove':
        return remove(rest, deps);
      default:
        say(USAGE);
        return sub === undefined || sub === '--help' || sub === 'help' ? 0 : 1;
    }
  } catch (err) {
    console.error(`${ui.mark('fail')} ${(err as Error).message}`);
    return 1;
  }
}

function need(name: string | undefined): InstanceInfo {
  const valid = validateInstanceName(name);
  const info = readInstance(valid);
  if (!info) throw new Error(`No instance "${valid}" (reaper-mcp instance list)`);
  return info;
}

function create(args: string[], deps: InstanceDeps): number {
  const name = args.find((a) => !a.startsWith('-') && a !== flagValue(args, '--port'));
  const portText = flagValue(args, '--port');
  const port = portText === undefined ? undefined : Number(portText);
  if (port !== undefined && (!Number.isInteger(port) || port < 1024 || port > 65535)) throw new Error(`--port needs a number from 1024 to 65535 (got ${portText})`);
  const visible = args.includes('--visible');
  const reaper = deps.findReaper();
  if (!reaper) throw new Error('Could not find REAPER (set REAPER_APP to REAPER.app on macOS, or to the reaper executable)');

  const info = createInstanceFiles({ name: validateInstanceName(name), port, visible, mainResource: deps.mainResource });
  deps.log(`${ui.mark('ok')} Made ${ui.bold(info.name)}: ${ui.dim(info.resourcePath)}`);

  try {
    if (deps.os === 'darwin') {
      const bundleId = `com.cockos.reaper.mcp-${info.name}`;
      const app = join(info.resourcePath, '..', 'REAPER.app');
      deps.log(ui.dim('  Copying REAPER.app (about 160 MB) so this instance has its own identity…'));
      buildAppCopy(reaper, app, bundleId, visible, deps.runner);
      Object.assign(info, { app, bundleId, appSourceMtimeMs: deps.mtimeMs(join(reaper, 'Contents', 'MacOS', 'REAPER')) });
      saveInstance(info);
    }
    if (!deps.runSetup(info)) throw new Error('Installing the bridge into the instance failed (output above)');
  } catch (err) {
    removeInstance(info.name);
    throw err;
  }
  deps.log(`${ui.mark('ok')} Bridge installed. Status page: ${ui.link(`http://localhost:${info.port}/mcp_bridge.html`)}`);
  deps.log(`\nNext: ${ui.cmd(`reaper-mcp instance connect ${info.name}`)}, then ${ui.cmd(`reaper-mcp instance start ${info.name} <project.rpp>`)}`);
  return 0;
}

function start(args: string[], deps: InstanceDeps): number {
  const info = need(args[0]);
  const reaper = deps.findReaper();
  if (!reaper) throw new Error('Could not find REAPER (set REAPER_APP)');
  if (bridgeAlive(info.resourcePath)) {
    deps.log(`${ui.mark('info')} ${info.name} is running already.`);
    return 0;
  }
  if (deps.os === 'darwin' && info.app) {
    const source = deps.mtimeMs(join(reaper, 'Contents', 'MacOS', 'REAPER'));
    if (!existsSync(info.app) || appCopyIsStale(info, source)) {
      deps.log(ui.dim('  REAPER was updated: refreshing this instance\'s copy of it…'));
      buildAppCopy(reaper, info.app, info.bundleId ?? `com.cockos.reaper.mcp-${info.name}`, info.visible, deps.runner);
      saveInstance({ ...info, appSourceMtimeMs: source });
    }
  }
  const project = args[1];
  if (project && !existsSync(project)) throw new Error(`Project not found: ${project}`);
  const cmd = launchCommand(info, project ? realpathSync(project) : undefined, deps.os, reaper);
  deps.launch(cmd.bin, cmd.args, cmd.detached);
  deps.log(`${ui.mark('ok')} Starting ${ui.bold(info.name)}${project ? ` with ${project}` : ''}. Its bridge comes up with REAPER: ${ui.link(`http://localhost:${info.port}/mcp_bridge.html`)}`);
  return 0;
}

function stop(args: string[], deps: InstanceDeps): number {
  const info = need(args[0]);
  if (deps.os === 'darwin' && info.bundleId) {
    // A normal quit: REAPER asks about unsaved changes itself, so nothing is lost
    deps.runner('osascript', ['-e', `tell application id "${info.bundleId}" to quit`]);
    deps.log(`${ui.mark('ok')} Asked ${ui.bold(info.name)} to quit. If it holds unsaved changes it waits for you to answer.`);
    return 0;
  }
  deps.log(`${ui.mark('info')} Quit ${info.name} from its own window (REAPER asks about unsaved changes there).`);
  return 0;
}

function connect(args: string[], deps: InstanceDeps): number {
  const info = need(args.find((a) => !a.startsWith('-')));
  const env = realEnv();
  const ids = parseHarnessFlag(['', '', ...args]) ?? detectHarnesses(env).map((h) => h.id);
  if (ids.length === 0) throw new Error('No supported harness found (install Claude Code, Codex CLI, Gemini CLI or Cursor, or pass --harness)');
  const server = serverSpecFor(info);
  const mainJs = realpathSync(process.argv[1]);
  let failed = false;
  for (const id of ids) {
    const h = HARNESSES.find((x) => x.id === id);
    const r = connectHarness(id, process.execPath, mainJs, env, undefined, server);
    if (r.status === 'failed') {
      failed = true;
      deps.log(`${ui.mark('fail')} Could not connect ${h?.name ?? id}: ${r.detail}\n  ${ui.dim('To connect it yourself:')} ${ui.cmd(r.manual ?? '')}`);
    } else {
      deps.log(`${ui.mark('ok')} ${h?.name ?? id}: ${r.status === 'already' ? 'already has' : 'now has'} the "${server.name}" server`);
    }
  }
  if (!failed) deps.log(ui.dim(`  Restart the agent, then tell it which REAPER to use: "${server.name}" is the background one, "reaper" is yours.`));
  return failed ? 1 : 0;
}

function list(deps: InstanceDeps): number {
  const all = listInstances();
  if (all.length === 0) {
    deps.log(`No instances yet (they live in ${instancesRoot()}). Make one: ${ui.cmd('reaper-mcp instance create background')}`);
    return 0;
  }
  for (const i of all) {
    const state = bridgeAlive(i.resourcePath) ? ui.mark('ok') + ' bridge answers' : ui.mark('info') + ' not running';
    deps.log(`${ui.bold(i.name.padEnd(16))} port ${i.port}  ${state}  ${ui.dim(i.visible ? 'visible' : 'background')}`);
  }
  return 0;
}

function remove(args: string[], deps: InstanceDeps): number {
  const info = need(args[0]);
  if (bridgeAlive(info.resourcePath)) throw new Error(`${info.name} is running: stop it first (reaper-mcp instance stop ${info.name})`);
  removeInstance(info.name);
  deps.log(`${ui.mark('ok')} Removed ${info.name}. Projects you saved are wherever you saved them; only the instance's settings and bridge went.`);
  return 0;
}
