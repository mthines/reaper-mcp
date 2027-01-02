/**
 * `reaper-mcp remote`: runs the phone remote's server. The bridge page's Phone remote switch starts it with
 * `--switched=<run>` (reaper/mcp_remote_lib.lua) and writes that run to `remote.on` in the bridge folder; run by hand
 * it writes its own. A server stops once `remote.on` no longer names its run: the switch was turned off, or a newer
 * server took over. A switched one also stops once REAPER (`--reaper-pid`) has quit. It makes a new code when
 * `remote.pair` changes. It keeps its port in `remote.port`, so a page on a phone's home screen still opens next time.
 */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { networkInterfaces, tmpdir, type NetworkInterfaceInfo } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { defaultResourcePath, ensureBridgeDir, getReaperResourcePath, sendCommand, withdrawCommands } from '../bridge.js';
import { bridgeAlive, listInstances } from '../instance.js';
import { Mix } from './mix.js';
import { Phones } from './phones.js';
import { createRemoteServer, type Bridge, type Target } from './server.js';

/** mcp_remote_lib.lua shows what follows this in Settings, so those messages are written for a person */
const CANNOT_START = 'Phone remote could not start. ';

const DEFAULT_PORT = 8097;
const PORT_TRIES = 10;
/** The server this one replaces lets go of the port within a tick */
const OWN_PORT_WAIT_MS = 3000;
const TICK_MS = 1000;
const PUBLISH_EVERY_MS = 2000;

export interface RemoteAddress { url: string; kind: 'name' | 'network' | 'tailscale' }

/** Tailscale gives every device an address in 100.64.0.0/10, reachable from anywhere the phone also runs it. */
const isTailscale = (address: string) => {
  const [a, b] = address.split('.').map(Number);
  return a === 100 && b >= 64 && b < 128;
};
/** Home networks and phone hotspots. Anything else (a VPN's tunnel, a public address) is not where the phone is. */
const isPrivate = (address: string) => /^(192\.168\.|172\.(1[6-9]|2\d|3[01])\.|10\.)/.test(address);

/** The name a Mac answers to on any local network. Linux has one only where Avahi runs, so none is offered there. */
function localName(): string | undefined {
  if (process.platform !== 'darwin') return undefined;
  try {
    const name = execFileSync('/usr/sbin/scutil', ['--get', 'LocalHostName'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return name ? `${name}.local` : undefined;
  } catch {
    return undefined;
  }
}

/** By name first: it stays the same when the computer changes network, and with it a phone's pairing and home-screen icon. */
export function addresses(port: number, name?: string, interfaces: NodeJS.Dict<NetworkInterfaceInfo[]> = networkInterfaces()): RemoteAddress[] {
  const out: RemoteAddress[] = [];
  for (const [device, list] of Object.entries(interfaces)) {
    for (const { address, family, internal } of list ?? []) {
      if (internal || family !== 'IPv4') continue;
      if (isTailscale(address)) out.push({ url: `http://${address}:${port}/phone`, kind: 'tailscale' });
      // bridge*/vmnet* are virtual machines' networks, utun*/tun*/wg* are VPN tunnels
      else if (isPrivate(address) && !/^(utun|tun|wg|bridge|vmnet|vmenet|docker|veth)/.test(device)) out.push({ url: `http://${address}:${port}/phone`, kind: 'network' });
    }
  }
  if (name && out.some((a) => a.kind === 'network')) out.push({ url: `http://${name}:${port}/phone`, kind: 'name' });
  return out.sort((a, b) => a.kind.localeCompare(b.kind)); // name, network, tailscale
}

/** Listens on `own`, the port it had before, or else on `first` or the next free one: a second REAPER's remote takes the one after. */
async function listen(server: Server, first: number, own?: number): Promise<number> {
  const free = (port: number) => new Promise<boolean>((resolve, reject) => {
    const onError = (err: NodeJS.ErrnoException) => {
      server.off('listening', onListening);
      if (err.code === 'EADDRINUSE') resolve(false);
      else reject(err);
    };
    const onListening = () => {
      server.off('error', onError);
      resolve(true);
    };
    server.once('error', onError).once('listening', onListening).listen(port, '0.0.0.0');
  });
  for (const until = Date.now() + OWN_PORT_WAIT_MS; own && Date.now() < until; await sleep(100)) {
    if (await free(own)) return own;
  }
  for (let port = first; port < first + PORT_TRIES; port++) {
    if (await free(port)) return port;
  }
  throw new Error(`${CANNOT_START}Other programs use all of its ports (${first} to ${first + PORT_TRIES - 1}). Close one of them, or restart the computer, then try again.`);
}

const textOf = (file: string) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};

const optionOf = (argv: string[], name: string) => argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

/** Asks the system, not the bridge: a REAPER that renders for minutes answers nothing but is still there. */
function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as NodeJS.ErrnoException).code !== 'ESRCH';
  }
}

/** @param pageFile - The built bridge page (mcp_bridge.html). */
export async function remoteCommand(argv: string[], pageFile: string): Promise<number> {
  if (!existsSync(pageFile)) throw new Error(`${CANNOT_START}Its page is missing from this install. Install reaper-mcp again (in a clone: pnpm nx build bridge-ui).`);
  const switched = optionOf(argv, 'switched');
  const reaperPid = Number(optionOf(argv, 'reaper-pid'));
  const run = switched ?? `terminal-${process.pid}-${Date.now()}`;
  const dir = await ensureBridgeDir();
  const file = (name: string) => join(dir, name);
  const onFile = file('remote.on');
  const pairFile = file('remote.pair');
  const feedFile = file('remote.json');
  const scratch = join(tmpdir(), `reaper-mcp-remote-${randomUUID()}`); // made with the first mix, so a failed start leaves nothing
  const phonesFile = file('remote_phones.json');
  const phones = new Phones(phonesFile);
  const inCharge = () => textOf(onFile) === run;
  const home = resolve(getReaperResourcePath());
  const host = listInstances().find((i) => resolve(i.resourcePath) === home)?.name ?? 'default';
  function target(peer?: string) {
    const peerDir = peer && join(peer, 'Scripts', 'mcp_bridge_data');
    const bridge: Bridge = async (type, params, timeoutMs) => {
      // Rendering takes several commands. Check ownership again before each one.
      if (!inCharge() || (peer && !bridgeAlive(peer))) return { success: false, unreachable: true };
      const reply = await sendCommand(type as Parameters<typeof sendCommand>[0], params, timeoutMs, peerDir);
      return { ...reply, unreachable: !reply.success && /^(Timeout|Bridge not running):/.test(reply.error ?? '') };
    };
    const mixDir = join(scratch, randomUUID());
    return { bridge, mix: new Mix(bridge, mixDir), mixDir };
  }
  const peers = new Map<string, ReturnType<typeof target>>();
  function instances() {
    const running = new Map<string, Target>();
    const active = new Set<string>();
    const all = [{ name: 'default', resourcePath: defaultResourcePath() }, ...listInstances()];
    for (const { name, resourcePath } of all) {
      const path = resolve(resourcePath);
      if (path === home || name === host) continue;
      const previous = peers.get(path);
      if (!bridgeAlive(path) && previous?.mix.status().state !== 'rendering') continue;
      const peer = previous ?? target(path);
      active.add(path);
      peers.set(path, peer);
      running.set(name, peer);
    }
    // A peer can also disappear from the registry entirely. Let an ongoing render finish first.
    for (const [path, peer] of peers) {
      if (active.has(path) || peer.mix.status().state === 'rendering') continue;
      peers.delete(path);
      void rm(peer.mixDir, { recursive: true, force: true }).catch((err) => console.error('[reaper-mcp remote] Could not remove the old mix:', err));
    }
    return running;
  }
  // Turning it off removes both files; on again, only the first is back, and the phones this server remembers are forgotten
  const turnedOff = () => !existsSync(onFile) || !existsSync(phonesFile);
  const server = createRemoteServer({ ...target(), host, instances, phones, pageFile, inCharge, turnedOff });
  const first = Number(process.env['REAPER_REMOTE_PORT']) || DEFAULT_PORT;
  const had = Number(textOf(file('remote.port')));
  const own = had >= first && had < first + PORT_TRIES ? had : undefined;
  if (!switched) writeFileSync(onFile, run); // before it listens: one that runs already gives up the port on reading this
  const port = await listen(server, first, own).catch((err: unknown) => {
    if (!switched && inCharge()) rmSync(onFile, { force: true });
    throw err;
  });
  if (!own) writeFileSync(file('remote.port'), String(port)); // one that is only taken for now stays its own
  const name = localName();

  const publish = () => {
    const code = phones.code;
    const text = JSON.stringify({ at: Date.now(), port, urls: addresses(port, name), code: code?.code, codeExpires: code?.expires, phones: phones.count });
    writeFileSync(file('remote.json.tmp'), text, { mode: 0o600 });
    renameSync(file('remote.json.tmp'), feedFile); // the bridge never reads half a file
  };
  if (!switched) {
    console.log('Phone remote is running. Open one of these on your phone:');
    for (const a of addresses(port, name)) console.log(`  ${a.url}${a.kind === 'tailscale' ? '   (Tailscale: works away from home)' : ''}`);
    console.log(`Pairing code: ${phones.code?.code} (10 minutes, one phone). Ctrl+C stops it.`);
  }

  await new Promise<void>((resolve) => {
    let pairRequest = textOf(pairFile);
    let published = 0;
    let shown = '';
    const tick = () => {
      if (!inCharge()) {
        if (!switched) console.log('Stopped: the phone remote was turned off in REAPER, or started again.');
        return stop();
      }
      if (reaperPid > 0 && !isRunning(reaperPid)) return stop();
      const asked = textOf(pairFile);
      if (asked !== pairRequest) {
        pairRequest = asked;
        if (asked) phones.newCode();
      }
      const now = `${phones.code?.code} ${phones.count}`;
      if (now !== shown || Date.now() - published >= PUBLISH_EVERY_MS) {
        shown = now;
        published = Date.now();
        publish();
      }
    };
    const timer = setInterval(tick, TICK_MS);
    const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;
    // A closed terminal stops a server started in it, not a switched one: Node undoes nohup's ignoring of SIGHUP
    const onSignal = (signal: NodeJS.Signals) => {
      if (signal !== 'SIGHUP' || !switched) stop();
    };
    const stop = () => {
      clearInterval(timer);
      for (const s of signals) process.off(s, onSignal);
      resolve();
    };
    for (const s of signals) process.on(s, onSignal);
    // Also after an uncaught error, and for a command still being written when it stops
    process.off('exit', withdrawCommands).once('exit', withdrawCommands);
    tick();
  });
  server.close();
  server.closeAllConnections();
  rmSync(scratch, { recursive: true, force: true });
  if (inCharge()) rmSync(onFile, { force: true });
  // Left alone when a newer server holds remote.on: it is that one's by now
  if (!textOf(onFile)) rmSync(feedFile, { force: true });
  withdrawCommands();
  return 0;
}
