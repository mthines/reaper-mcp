import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import type { Check } from './doctor-report.js';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_WEB_PORT, ensureWebInterface } from './cli.js';

/**
 * Extra REAPER instances: a second REAPER with its own resource folder, so an agent can work on one project (edits,
 * renders, meters, everything) while the person keeps working in theirs. The bridge, the server and the status page
 * need nothing new for that: the bridge folder follows REAPER's resource path, and the server already reads
 * `REAPER_RESOURCE_PATH` and `REAPER_WEB_PORT`. An instance is therefore only a resource folder (its own reaper.ini
 * with its own web port, the bridge installed in it, the plugin caches and libraries shared with the main one), a way
 * to start it, and a server entry in the agent's harness that carries those two variables.
 */

export const INSTANCE_NAME = /^[a-z][a-z0-9-]{0,29}$/;
/** The folder every instance lives in; `REAPER_MCP_INSTANCES_DIR` moves it (tests, a bigger disk) */
export function instancesRoot(): string {
  return process.env['REAPER_MCP_INSTANCES_DIR'] || join(homedir(), '.reaper-mcp', 'instances');
}

export interface InstanceInfo {
  name: string;
  /** The instance's REAPER resource folder: its reaper.ini, Scripts/ and the bridge folder are in here */
  resourcePath: string;
  /** Port of the instance's bridge status page (the main REAPER keeps 8099) */
  port: number;
  /** macOS: the private copy of REAPER.app this instance runs from; null elsewhere */
  app: string | null;
  bundleId: string | null;
  /** macOS: modified time of the REAPER the copy was made from, to notice an update of REAPER */
  appSourceMtimeMs: number | null;
  /** Shown in the Dock and with windows like any REAPER; false = no Dock icon and no focus grab (macOS) */
  visible: boolean;
  created: string;
}

export function validateInstanceName(name: string | undefined): string {
  if (!name || !INSTANCE_NAME.test(name)) {
    throw new Error(`Instance names are lowercase letters, digits and dashes, starting with a letter (got ${JSON.stringify(name ?? '')}), for example: background`);
  }
  if (name === 'default') throw new Error('"default" is your own REAPER: pick another name');
  return name;
}

const instanceDir = (name: string, root = instancesRoot()): string => join(root, name);
const infoPath = (name: string, root = instancesRoot()): string => join(instanceDir(name, root), 'instance.json');

/**
 * reaper.ini for an instance, from the main one: the same audio device and plugin preferences, but every control
 * surface replaced by one web interface on `port`. A second REAPER must not open the first one's web port or the
 * OSC and MIDI control surfaces the person set up for their own. It starts empty (`loadlastproj=0`) unless given a project.
 */
export function iniForInstance(mainIni: string, port: number): string {
  const eol = mainIni.includes('\r\n') ? '\r\n' : '\n';
  const kept = mainIni.split(/\r?\n/).filter((line) => !/^csurf_(?:cnt|\d+)=/.test(line) && !/^loadlastproj=/.test(line));
  // Never open the person's last project too: a second copy of a heavy session can run a machine out of memory
  const header = kept.findIndex((l) => l.trim() === '[REAPER]');
  if (header === -1) kept.unshift('[REAPER]', 'loadlastproj=0');
  else kept.splice(header + 1, 0, 'loadlastproj=0');
  return ensureWebInterface(kept.join(eol), port).ini;
}

/** Files of the main resource folder the instance reads too: plugin caches and the licence, so nothing is scanned again */
const SHARED_FILES = [/^reaper-vstplugins.*\.ini$/, /^reaper-auplugins.*\.ini$/, /^reaper-clap-.*\.ini$/, /^reaper-jsfx\.ini$/, /^reaper-fxfolders\.ini$/, /^reaper-fxtags\.ini$/, /^reaper-license\.rk$/];
/** Folders it reads too, as one link: what the person's projects use and `setup` never writes into */
const SHARED_DIRS = ['UserPlugins', 'FXChains', 'TrackTemplates', 'MIDINoteNames', 'ProjectTemplates'];
/**
 * Folders `setup` writes into (the bridge's JSFX, the example plugins and their presets). A link would let the
 * instance's setup rewrite the person's own files, so each is a real folder of links to the main one's entries,
 * leaving out what setup installs: those files exist once per instance.
 * Keys are paths in the resource folder; a value says which entries of that folder stay out of the share.
 */
const SPLIT_DIRS: Record<string, RegExp> = {
  Effects: /^reaper-mcp$/,
  'Effects/reaper-mcp-generated': /^examples$/,
  presets: /^js-reaper-mcp-generated_examples_/,
};

function link(target: string, path: string, isDir: boolean): void {
  try {
    symlinkSync(target, path, isDir ? (platform() === 'win32' ? 'junction' : 'dir') : 'file');
  } catch (err) {
    // Windows without the privilege for file links: a copy still spares the plugin scan
    if (isDir) throw err;
    copyFileSync(target, path);
  }
}

/** Share one split folder: a real folder here, a link for each entry of the main one that setup does not own */
function linkSplit(main: string, instance: string, rel: string, linked: string[]): void {
  const src = join(main, rel);
  if (!existsSync(src) || !statSync(src).isDirectory()) return;
  const dest = join(instance, rel);
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const entryRel = `${rel}/${entry}`;
    if (SPLIT_DIRS[rel].test(entry)) continue;
    if (entryRel in SPLIT_DIRS) {
      linkSplit(main, instance, entryRel, linked);
      continue;
    }
    if (existsSync(join(dest, entry))) continue;
    link(join(src, entry), join(dest, entry), statSync(join(src, entry)).isDirectory());
    linked.push(entryRel);
  }
}

/**
 * Link what is shared from the main resource folder into the instance's. Returns what was linked.
 * Nothing the instance's setup or the bridge writes ever goes through a link into the main folder.
 */
export function linkShared(mainResource: string, instanceResource: string): string[] {
  const linked: string[] = [];
  if (!existsSync(mainResource)) return linked;
  for (const entry of readdirSync(mainResource)) {
    if (SHARED_FILES.some((re) => re.test(entry)) || SHARED_DIRS.includes(entry)) {
      const dest = join(instanceResource, entry);
      if (existsSync(dest)) continue;
      link(join(mainResource, entry), dest, SHARED_DIRS.includes(entry));
      linked.push(entry);
    }
  }
  for (const top of ['Effects', 'presets']) linkSplit(mainResource, instanceResource, top, linked);
  return linked;
}

/**
 * ReaPack lives in the shared UserPlugins, so the instance loads it too, and in a folder with no reapack.ini it shows
 * its first-run "Manage repositories" window on every new instance. A copy of the main settings (repositories, options)
 * makes it a configured install. A copy, not a link: ReaPack writes window positions into it. Never `ReaPack/` itself:
 * its registry lists what is installed in the main folder, which the instance does not have.
 */
export function seedReaPack(mainResource: string, instanceResource: string): boolean {
  const src = join(mainResource, 'reapack.ini');
  const dest = join(instanceResource, 'reapack.ini');
  if (!existsSync(src) || existsSync(dest)) return false;
  copyFileSync(src, dest);
  return true;
}

/** The lowest port from `from` up that no instance uses (the main REAPER's own page is on 8099) */
export function nextFreePort(used: number[], from = DEFAULT_WEB_PORT + 1): number {
  let port = from;
  while (used.includes(port)) port++;
  return port;
}

export function listInstances(root = instancesRoot()): InstanceInfo[] {
  if (!existsSync(root)) return [];
  const out: InstanceInfo[] = [];
  for (const name of readdirSync(root).sort()) {
    const info = readInstance(name, root);
    if (info) out.push(info);
  }
  return out;
}

export function readInstance(name: string, root = instancesRoot()): InstanceInfo | null {
  try {
    return JSON.parse(readFileSync(infoPath(name, root), 'utf-8')) as InstanceInfo;
  } catch {
    return null;
  }
}

export interface CreateOptions {
  name: string;
  /** Default: the next free port above the main REAPER's */
  port?: number;
  visible?: boolean;
  /** The main REAPER's resource folder (the one the server uses without an instance) */
  mainResource: string;
  root?: string;
}

/**
 * Make the instance's resource folder: reaper.ini, links to what is shared. Installing the bridge into it is `setup`
 * run with `REAPER_RESOURCE_PATH` pointing here (the caller does that: it is the same code as any other setup).
 * Throws when the name is taken, a port is in use by another instance, or the main REAPER has never run.
 */
export function createInstanceFiles(options: CreateOptions): InstanceInfo {
  const name = validateInstanceName(options.name);
  const root = options.root ?? instancesRoot();
  if (readInstance(name, root)) throw new Error(`Instance "${name}" exists already (reaper-mcp instance remove ${name} first, or pick another name)`);
  const mainIni = join(options.mainResource, 'reaper.ini');
  if (!existsSync(mainIni)) throw new Error(`${mainIni} not found: start REAPER once, quit it, then create the instance (or set REAPER_RESOURCE_PATH to REAPER's resource folder)`);

  const taken = listInstances(root).map((i) => i.port);
  const port = options.port ?? nextFreePort([...taken, Number(process.env['REAPER_WEB_PORT']) || DEFAULT_WEB_PORT]);
  if (taken.includes(port)) throw new Error(`Port ${port} is used by another instance (reaper-mcp instance list)`);

  const resourcePath = join(instanceDir(name, root), 'REAPER');
  mkdirSync(join(resourcePath, 'Scripts'), { recursive: true });
  // The bridge reads this to tell the status page (and its own quit request) which instance it is; the main REAPER has none
  writeInstanceConf({ name, resourcePath });
  writeFileSync(join(resourcePath, 'reaper.ini'), iniForInstance(readFileSync(mainIni, 'utf-8'), port), 'utf-8');
  linkShared(options.mainResource, resourcePath);
  seedReaPack(options.mainResource, resourcePath);

  const info: InstanceInfo = {
    name,
    resourcePath,
    port,
    app: null,
    bundleId: null,
    appSourceMtimeMs: null,
    visible: options.visible ?? false,
    created: new Date().toISOString(),
  };
  saveInstance(info, root);
  return info;
}

export function saveInstance(info: InstanceInfo, root = instancesRoot()): void {
  writeFileSync(infoPath(info.name, root), JSON.stringify(info, null, 2) + '\n', 'utf-8');
}

/** Delete the instance's folder (its reaper.ini, bridge, saved settings). Never the main REAPER's or what the links point at. */
export function removeInstance(name: string, root = instancesRoot()): boolean {
  validateInstanceName(name);
  if (!readInstance(name, root)) return false;
  // rmSync removes a symlink itself, never what it points at
  rmSync(instanceDir(name, root), { recursive: true, force: true });
  return true;
}

/** What starts the instance's REAPER: on macOS its private app copy through `open` (a second instance of the same app needs -n) */
export function launchCommand(info: InstanceInfo, project: string | undefined, os: NodeJS.Platform, reaperExe: string): { bin: string; args: string[]; detached: boolean } {
  const reaperArgs = ['-newinst', '-nosplash', '-cfgfile', join(info.resourcePath, 'reaper.ini'), ...(project ? [project] : [])];
  if (os === 'darwin' && info.app) return { bin: 'open', args: ['-n', '-g', '-a', info.app, '--args', ...reaperArgs], detached: false };
  return { bin: reaperExe, args: reaperArgs, detached: true };
}

/** Next to mcp_bridge.lua in an instance's Scripts folder: plain key=value lines, like mcp_update.conf */
export const INSTANCE_CONF = 'mcp_instance.conf';
export function writeInstanceConf(info: { name: string; resourcePath: string }): void {
  mkdirSync(join(info.resourcePath, 'Scripts'), { recursive: true });
  writeFileSync(join(info.resourcePath, 'Scripts', INSTANCE_CONF), instanceConfText(info.name), 'utf-8');
}
export function instanceConfText(name: string): string {
  return `name=${name}\n`;
}

/** One line per instance for `doctor` and `status`: name, port, and whether its bridge answers */
export interface InstanceLine {
  name: string;
  port: number;
  running: boolean;
}
export function instanceLines(root = instancesRoot(), now = Date.now()): InstanceLine[] {
  return listInstances(root).map((i) => ({ name: i.name, port: i.port, running: bridgeAlive(i.resourcePath, now) }));
}

/** What `status` and `doctor` say about one instance */
export function instanceText(i: InstanceLine): string {
  return `${i.name}: port ${i.port}, ${i.running ? 'bridge answers' : 'not running'}`;
}

/** The `doctor` row for the instances; null when there are none, so a REAPER without instances sees nothing new */
export function instancesCheck(lines: InstanceLine[]): Check | null {
  if (lines.length === 0) return null;
  return {
    label: 'Instances',
    status: 'info',
    detail: lines.map(instanceText).join(' · '),
    fix: lines.some((i) => !i.running) ? 'reaper-mcp instance start <name> for one that is not running' : undefined,
  };
}

/** The bridge in an instance answers when its heartbeat is a few seconds old at most */
export function bridgeAlive(resourcePath: string, now = Date.now()): boolean {
  try {
    const ts = JSON.parse(readFileSync(join(resourcePath, 'Scripts', 'mcp_bridge_data', 'heartbeat.json'), 'utf-8')).timestamp;
    return typeof ts === 'number' && Math.abs(now - ts) < 5000;
  } catch {
    return false;
  }
}

/** The server entry an agent's harness needs to talk to this instance */
export function serverSpecFor(info: InstanceInfo): { name: string; env: Record<string, string> } {
  return {
    name: `reaper-${info.name}`,
    env: { REAPER_RESOURCE_PATH: info.resourcePath, REAPER_WEB_PORT: String(info.port), REAPER_MCP_INSTANCE: info.name },
  };
}

export type Runner = (bin: string, args: string[]) => void;

/**
 * macOS: a private copy of REAPER.app with its own bundle id, so the system and `open -b` tell it from the person's REAPER
 * (focus hand-back, quitting), and, unless `visible`, `LSUIElement`: no Dock icon and no focus when it renders
 * (measured: a plain second launch holds the focus for its whole life, the UI-element copy for none of it).
 * The copy is ad-hoc signed, as the original's signature does not survive the edit of Info.plist.
 */
export function buildAppCopy(source: string, dest: string, bundleId: string, visible: boolean, run: Runner): void {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(join(dest, '..'), { recursive: true });
  run('ditto', [source, dest]);
  const plist = join(dest, 'Contents', 'Info.plist');
  const buddy = '/usr/libexec/PlistBuddy';
  run(buddy, ['-c', `Set :CFBundleIdentifier ${bundleId}`, plist]);
  if (!visible) {
    try {
      run(buddy, ['-c', 'Set :LSUIElement true', plist]);
    } catch {
      run(buddy, ['-c', 'Add :LSUIElement bool true', plist]);
    }
  }
  run('xattr', ['-cr', dest]);
  run('codesign', ['--force', '--deep', '--sign', '-', dest]);
}

/** True when REAPER itself was updated or replaced since the copy was made */
export function appCopyIsStale(info: InstanceInfo, sourceMtimeMs: number | null): boolean {
  return Boolean(info.app) && info.appSourceMtimeMs !== sourceMtimeMs;
}
