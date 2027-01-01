/**
 * `reaper-mcp remote`: runs the phone remote's server. The bridge page's Phone remote switch starts it with
 * `--switched` (reaper/mcp_remote_lib.lua), and then the switch's files in the bridge folder rule it: it stops when
 * `remote.on` goes away and makes a new code when `remote.pair` changes. Run by hand it stays until Ctrl+C.
 */
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { networkInterfaces, tmpdir, type NetworkInterfaceInfo } from 'node:os';
import { join } from 'node:path';
import { ensureBridgeDir, sendCommand } from '../bridge.js';
import { Mix } from './mix.js';
import { Phones } from './phones.js';
import { createRemoteServer, type Bridge } from './server.js';

const DEFAULT_PORT = 8097;
const PORT_TRIES = 10;
const TICK_MS = 1000;
const PUBLISH_EVERY_MS = 2000;

export interface RemoteAddress { url: string; kind: 'network' | 'tailscale' }

/** Tailscale gives every device an address in 100.64.0.0/10, reachable from anywhere the phone also runs it. */
const isTailscale = (address: string) => {
  const [a, b] = address.split('.').map(Number);
  return a === 100 && b >= 64 && b < 128;
};
/** Home networks and phone hotspots. Anything else (a VPN's tunnel, a public address) is not where the phone is. */
const isPrivate = (address: string) => /^(192\.168\.|172\.(1[6-9]|2\d|3[01])\.|10\.)/.test(address);

export function addresses(port: number, interfaces: NodeJS.Dict<NetworkInterfaceInfo[]> = networkInterfaces()): RemoteAddress[] {
  const out: RemoteAddress[] = [];
  for (const [name, list] of Object.entries(interfaces)) {
    for (const { address, family, internal } of list ?? []) {
      if (internal || family !== 'IPv4') continue;
      if (isTailscale(address)) out.push({ url: `http://${address}:${port}/phone`, kind: 'tailscale' });
      // bridge*/vmnet* are virtual machines' networks, utun*/tun*/wg* are VPN tunnels
      else if (isPrivate(address) && !/^(utun|tun|wg|bridge|vmnet|vmenet|docker|veth)/.test(name)) out.push({ url: `http://${address}:${port}/phone`, kind: 'network' });
    }
  }
  return out.sort((a, b) => a.kind.localeCompare(b.kind));
}

const bridge: Bridge = async (type, params, timeoutMs) => {
  // Internal commands are not CommandTypes: they are no tools
  const res = await sendCommand(type as Parameters<typeof sendCommand>[0], params, timeoutMs);
  return { ...res, unreachable: !res.success && /^(Timeout|Bridge not running):/.test(res.error ?? '') };
};

/** Listens on `first`, or the next free port: a second REAPER's remote takes the one after. */
async function listen(server: Server, first: number): Promise<number> {
  for (let port = first; port < first + PORT_TRIES; port++) {
    const ok = await new Promise<boolean>((resolve, reject) => {
      const onError = (err: NodeJS.ErrnoException) => (err.code === 'EADDRINUSE' ? resolve(false) : reject(err));
      server.once('error', onError);
      server.listen(port, '0.0.0.0', () => {
        server.off('error', onError);
        resolve(true);
      });
    });
    if (ok) return port;
  }
  throw new Error(`Ports ${first} to ${first + PORT_TRIES - 1} are all in use. Set REAPER_REMOTE_PORT to another one.`);
}

const textOf = (file: string) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};

/** @param pageFile - The built bridge page (mcp_bridge.html). */
export async function remoteCommand(argv: string[], pageFile: string): Promise<number> {
  if (!existsSync(pageFile)) throw new Error(`The page is missing (${pageFile}). Build it first: pnpm nx build bridge-ui`);
  const switched = argv.includes('--switched');
  const dir = await ensureBridgeDir();
  const file = (name: string) => join(dir, name);
  const scratch = mkdtempSync(join(tmpdir(), 'reaper-mcp-remote-'));
  const phones = new Phones(file('remote_phones.json'));
  const mix = new Mix(bridge, scratch);
  const server = createRemoteServer({ bridge, phones, mix, pageFile });
  const port = await listen(server, Number(process.env['REAPER_REMOTE_PORT']) || DEFAULT_PORT);

  const publish = () => {
    const code = phones.code;
    const text = JSON.stringify({ at: Date.now(), port, urls: addresses(port), code: code?.code, codeExpires: code?.expires, phones: phones.count });
    writeFileSync(file('remote.json.tmp'), text, { mode: 0o600 });
    renameSync(file('remote.json.tmp'), file('remote.json')); // the bridge never reads half a file
  };
  if (!switched) {
    console.log('Phone remote is running. Open one of these on your phone:');
    for (const a of addresses(port)) console.log(`  ${a.url}${a.kind === 'tailscale' ? '   (Tailscale: works away from home)' : ''}`);
    console.log(`Pairing code: ${phones.code?.code} (10 minutes, one phone). Ctrl+C stops it.`);
  }

  await new Promise<void>((resolve) => {
    let pairRequest = textOf(file('remote.pair'));
    let published = 0;
    let shown = '';
    const timer = setInterval(() => {
      if (switched && !existsSync(file('remote.on'))) return stop();
      const asked = textOf(file('remote.pair'));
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
    }, TICK_MS);
    const stop = () => {
      clearInterval(timer);
      resolve();
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    publish();
  });
  server.close();
  server.closeAllConnections();
  rmSync(scratch, { recursive: true, force: true });
  rmSync(file('remote.json'), { force: true });
  return 0;
}
