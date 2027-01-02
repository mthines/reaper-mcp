import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Test helper (not a test): runs the BUILT package the way an npm user does, outside any clone, in an empty HOME with a
// REAPER resource folder of its own. Needs `pnpm nx build reaper-mcp-server`; CI builds before it tests, and the suites
// that use this skip without a build (and fail in CI).

const here = dirname(fileURLToPath(import.meta.url));
const builtPackage = join(here, '..', '..', '..', 'dist', 'apps', 'reaper-mcp-server');
const serverDeps = join(here, '..', 'node_modules');
const windows = process.platform === 'win32';

export const built = existsSync(join(builtPackage, 'main.js')) && existsSync(join(builtPackage, 'claude', 'skills')) && existsSync(serverDeps);

/** Run the suites that need the build? Locally they are skipped without one; in CI a missing build is a failure, never a silent pass. */
export const runBuiltSuites = built || Boolean(process.env['CI']);

export function requireBuild(): void {
  if (!built) throw new Error('The built package is missing: run `pnpm nx build reaper-mcp-server` first (CI builds before it tests).');
}

/**
 * Stands in for a harness's own command (the real ones need an account and a network). Like them, `mcp add` writes
 * the harness's config file and `mcp remove` takes the entry out again.
 */
const FAKE_HARNESS = `#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const name = path.basename(process.argv[1]);
const [group, action, ...rest] = process.argv.slice(2);
if (group !== 'mcp') process.exit(0);
const home = process.env.HOME;
const file = { claude: path.join(home, '.claude.json'), gemini: path.join(home, '.gemini', 'settings.json'), agy: path.join(home, '.gemini', 'config', 'mcp_config.json'), codex: path.join(process.env.CODEX_HOME || path.join(home, '.codex'), 'config.toml') }[name];
fs.mkdirSync(path.dirname(file), { recursive: true });
if (action === 'remove') { fs.rmSync(file, { force: true }); process.exit(0); }
if (action !== 'add') process.exit(0);
// claude: [--env K=V] --scope user <name> -- <cmd…> · codex: <name> -- <cmd…> · gemini: --scope user <name> <cmd…> · agy: [-e K=V] <name> -- <cmd…>
const words = [];
const env = {};
for (let i = 0; i < rest.length; i++) {
  if (rest[i] === '--') continue;
  if (rest[i] === '--scope') i++;
  else if (rest[i] === '-e' || rest[i] === '--env') { const [k, ...v] = rest[++i].split('='); env[k] = v.join('='); }
  else words.push(rest[i]);
}
const [server, command, ...args] = words;
if (name === 'codex') fs.appendFileSync(file, '[mcp_servers.' + server + ']\\ncommand = ' + JSON.stringify(command) + '\\nargs = ' + JSON.stringify(args) + '\\n');
else {
  const config = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : {};
  config.mcpServers = { ...config.mcpServers, [server]: { command, args, ...(Object.keys(env).length ? { env } : {}) } };
  fs.writeFileSync(file, JSON.stringify(config, null, 2));
}
`;

export interface Machine {
  home: string;
  /** The REAPER resource folder the package installs into */
  reaper: string;
  run(...args: string[]): { code: number | null; out: string; err: string };
  /** Start a command that keeps running, such as `serve`; the test stops it */
  start(...args: string[]): ChildProcessWithoutNullStreams;
}

export type FakeHarness = 'claude' | 'codex' | 'gemini' | 'agy';

/**
 * A fresh machine under `sandbox/<name>`: an empty HOME, the `installed` harness commands on PATH, Cursor's config
 * folder when asked, and a REAPER resource folder (with a reaper.ini when asked, as after REAPER's first start).
 * PATH holds only those commands and node, so `pgrep` is missing and REAPER never counts as running.
 */
export function machine(sandbox: string, name: string, installed: FakeHarness[] = [], opts: { cursor?: boolean; reaperIni?: boolean } = {}): Machine {
  const root = join(sandbox, name);
  const home = join(root, 'home');
  const bin = join(root, 'bin');
  const pkg = join(root, 'npm', 'reaper-mcp');
  const reaper = join(home, 'REAPER');
  mkdirSync(join(home, 'Music'), { recursive: true });
  mkdirSync(bin, { recursive: true });
  mkdirSync(reaper, { recursive: true });
  cpSync(builtPackage, pkg, { recursive: true });
  symlinkSync(serverDeps, join(pkg, 'node_modules'), 'junction'); // the folder link Windows allows everyone; a plain link elsewhere
  // The status page the real package ships (a page and a PWA manifest are enough for setup to install it)
  mkdirSync(join(pkg, 'bridge-ui'), { recursive: true }); // the real build already ships this folder in CI
  writeFileSync(join(pkg, 'bridge-ui', 'mcp_bridge.html'), '<!doctype html>\n');
  writeFileSync(join(pkg, 'bridge-ui', 'mcp_bridge.webmanifest'), '{}\n');
  if (opts.cursor) mkdirSync(join(home, '.cursor'));
  if (opts.reaperIni) writeFileSync(join(reaper, 'reaper.ini'), '[REAPER]\n');
  for (const h of installed) {
    writeFileSync(join(bin, h), FAKE_HARNESS);
    chmodSync(join(bin, h), 0o755);
    // Windows can't run a #! script: like npm, put a .cmd beside it
    if (windows) writeFileSync(join(bin, `${h}.cmd`), `@"${process.execPath}" "%~dp0${h}" %*\r\n`);
  }
  // node alone, never its folder: a global npm install puts other CLIs there (a real `claude` would count as installed)
  if (!windows) symlinkSync(process.execPath, join(bin, 'node'));
  const env: NodeJS.ProcessEnv = { HOME: home, REAPER_RESOURCE_PATH: reaper, REAPER_MCP_TELEMETRY: '0', PATH: bin };
  // Windows ignores HOME: without these the commands would write into the real user's folders. ComSpec runs the .cmd files.
  if (windows) Object.assign(env, { USERPROFILE: home, APPDATA: join(home, 'AppData', 'Roaming'), LOCALAPPDATA: join(home, 'AppData', 'Local'), ComSpec: process.env['ComSpec'] });
  const run = (...args: string[]) => {
    const r = spawnSync(process.execPath, [join(pkg, 'main.js'), ...args], { cwd: join(home, 'Music'), env, encoding: 'utf-8', timeout: 90_000 });
    return { code: r.status, out: normalise(r.stdout, { home, pkg, root }), err: normalise(r.stderr, { home, pkg, root }) };
  };
  // No update check: a server outside a clone would ask npm
  const start = (...args: string[]) => spawn(process.execPath, [join(pkg, 'main.js'), ...args], { cwd: join(home, 'Music'), env: { ...env, NO_UPDATE_NOTIFIER: '1' } });
  return { home, reaper, run, start };
}

/** How many skills or assets ship grows with the project, but nothing-versus-something is behaviour: a re-run must say `0 new` */
const nonZero = (n: string) => (n === '0' ? '0' : '<n>');

/** Paths and counts that differ by machine or grow with the project, so a snapshot changes only when the behaviour does */
export function normalise(text: string, p: { home: string; pkg: string; root: string }): string {
  return (
    text
      .split(p.pkg).join('<package>')
      .split(p.home).join('<home>')
      .split(p.root).join('<sandbox>')
      .split(process.execPath).join('<node>')
      .replace(/(?:<(?:package|home|sandbox)>|~)\\[^\s"',)]*/g, (path) => path.replace(/\\+/g, '/')) // Windows paths read like the others
      .replace(' to the real python.exe, not a .bat or .cmd shim', '') // doctor's Python advice on Windows only
      .replace(/\(\d+ REAPER tools allow-listed\)/g, '(<n> REAPER tools allow-listed)')
      .replace(/(\d+) (scripts|JSFX files|example plugins) installed/g, '<n> $2 installed')
      .replace(/: (\d+) new, (\d+) updated, (\d+) already current\./g, (_m, a, b, c) => `: ${nonZero(a)} new, ${nonZero(b)} updated, ${nonZero(c)} already current.`)
  );
}
