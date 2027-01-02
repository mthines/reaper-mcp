/** `reaper-mcp remote` as it runs: over real HTTP, ruled by the files the Phone remote switch writes. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request, type IncomingMessage } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { remoteCommand } from './command.js';

let root: string;
let dir: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'remote-command-'));
  dir = join(root, 'Scripts', 'mcp_bridge_data');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, 'page.html'), '<title>Navigator</title>');
  vi.stubEnv('REAPER_RESOURCE_PATH', root);
  vi.stubEnv('REAPER_MCP_INSTANCES_DIR', join(root, 'instances'));
  vi.stubEnv('REAPER_REMOTE_PORT', '28097');
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
const running: Promise<number>[] = [];
afterEach(async () => {
  rmSync(join(dir, 'remote.on'), { force: true });
  await Promise.all(running.splice(0));
  rmSync(root, { recursive: true, force: true });
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const feed = () => JSON.parse(readFileSync(join(dir, 'remote.json'), 'utf8')) as { port: number; code: string };
/** The commands waiting for REAPER */
const waiting = () => readdirSync(dir).filter((f) => f.startsWith('command_')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as { id: string; type: string });
const WAIT = { timeout: 5000, interval: 20 };

/** What the switch does on every start */
function switchOn(run: string, ...more: string[]) {
  writeFileSync(join(dir, 'remote.on'), run);
  return launch(`--switched=${run}`, ...more);
}
function launch(...argv: string[]) {
  const ended = remoteCommand(argv, join(root, 'page.html'));
  running.push(ended);
  return ended;
}
function switchOff() {
  for (const f of ['remote.on', 'remote.json', 'remote_phones.json', 'remote.pair']) rmSync(join(dir, f), { force: true });
}
async function pairedPhone() {
  await vi.waitFor(() => expect(existsSync(join(dir, 'remote.json'))).toBe(true), WAIT);
  const { port, code } = feed();
  const base = `http://127.0.0.1:${port}`;
  const pair = (typed: string) => fetch(`${base}/api/pair`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: typed }) });
  const res = await pair(code);
  const cookie = (res.headers.get('set-cookie') ?? '').split(';')[0];
  // A mix that does not exist answers 404 to a paired phone, and asks REAPER nothing
  const post = (path: string, body: unknown) => fetch(base + path, { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const page = async () => (await fetch(`${base}/_/GET/EXTSTATE/MCPBridge/status`, { headers: { cookie, 'x-reaper-mcp-page': '1' } })).status;
  return { port, pair, post, page, status: async () => (await fetch(`${base}/api/mix/none`, { headers: { cookie } })).status };
}

describe('the phone remote’s server', () => {
  it('forgets its phones at once when turned off and on again before it noticed, and leaves the new server alone', async () => {
    const first = switchOn('run-1');
    const phone = await pairedPhone();
    expect(await phone.status()).toBe(404);

    switchOff();
    switchOn('run-2');
    expect(await phone.status()).toBe(401);

    await expect(first).resolves.toBe(0);
    await vi.waitFor(() => expect(feed().port).toBe(phone.port), WAIT);
    expect(await phone.status()).toBe(401);
  });

  it('tells the bridge page to pair again once it is off, and to wait while another server takes over', async () => {
    const first = switchOn('run-1');
    const phone = await pairedPhone();
    writeFileSync(join(dir, 'remote.on'), 'run-2');
    expect(await phone.page()).toBe(503);
    await first;
    switchOff();
    switchOn('run-3');
    const again = await pairedPhone();
    switchOff();
    expect(await again.page()).toBe(401);
  });

  it('comes back on the same port, which a phone’s home-screen icon points at', async () => {
    const inTheWay = async (port: number) => {
      const other = createServer().listen(port, '0.0.0.0');
      await once(other, 'listening');
      return async () => { other.close(); await once(other, 'close'); };
    };
    const startsOn = async (run: string) => {
      const ended = switchOn(run);
      await vi.waitFor(() => expect(existsSync(join(dir, 'remote.json'))).toBe(true), { timeout: 8000, interval: 20 });
      const { port } = feed();
      switchOff();
      await ended;
      return port;
    };
    const freeFirst = await inTheWay(28097);
    expect(await startsOn('run-1')).toBe(28098);
    await freeFirst();
    expect(await startsOn('run-2')).toBe(28098); // not the lower one that is free by now

    const freeOwn = await inTheWay(28098);
    expect(await startsOn('run-3')).toBe(28097);
    await freeOwn();
    expect(await startsOn('run-4')).toBe(28098);
  }, 20_000);

  it('keeps its phones and port when the bridge replaces it, which an update does', async () => {
    const first = switchOn('run-1');
    const phone = await pairedPhone();
    const { code } = feed();
    switchOn('run-2');
    await expect(first).resolves.toBe(0);
    await vi.waitFor(() => expect(feed().code).not.toBe(code), WAIT);
    expect(feed().port).toBe(phone.port);
    expect(await phone.status()).toBe(404); // still paired
  });

  it('never asks a paired phone to pair again while another server takes over, and pairs nobody meanwhile', async () => {
    switchOn('run-1');
    const phone = await pairedPhone();
    await vi.waitFor(() => expect(feed().code).toBeUndefined(), WAIT); // used up
    writeFileSync(join(dir, 'remote.pair'), 'new');
    await vi.waitFor(() => expect(feed().code).toBeTruthy(), WAIT);
    const phones = readFileSync(join(dir, 'remote_phones.json'), 'utf8');

    writeFileSync(join(dir, 'remote.on'), 'run-2');
    expect(await phone.status()).toBe(503);
    expect((await phone.pair(feed().code)).status).toBe(401);
    expect(readFileSync(join(dir, 'remote_phones.json'), 'utf8')).toBe(phones);

    switchOn('run-2');
    const heard: number[] = [];
    await vi.waitFor(async () => {
      heard.push(await phone.status().catch(() => 0)); // 0: between the two servers nothing listens
      expect(heard.at(-1)).toBe(404);
    }, WAIT);
    expect(heard).not.toContain(401);
  });

  it('takes over the same port when started by hand while another one runs', async () => {
    const first = switchOn('run-1');
    const { port } = await pairedPhone();
    launch();
    await expect(first).resolves.toBe(0);
    await vi.waitFor(async () => expect((await fetch(`http://127.0.0.1:${port}/phone`)).status).toBe(200), WAIT);
  });

  it('started by hand with every port taken, it leaves no trace of a running remote', async () => {
    const others = await Promise.all(Array.from({ length: 10 }, async (_, i) => {
      const other = createServer().listen(28097 + i, '0.0.0.0');
      await once(other, 'listening');
      return other;
    }));
    try {
      await expect(remoteCommand([], join(root, 'page.html'))).rejects.toThrow('Other programs use all of its ports');
      expect(existsSync(join(dir, 'remote.on'))).toBe(false);
    } finally {
      for (const other of others) other.close();
    }
  });

  it('pairs nobody through a request that was still open when it was turned off', async () => {
    switchOn('run-1');
    const { port } = await pairedPhone();
    await vi.waitFor(() => expect(feed().code).toBeUndefined(), WAIT); // used up
    writeFileSync(join(dir, 'remote.pair'), 'new');
    await vi.waitFor(() => expect(feed().code).toBeTruthy(), WAIT);
    const body = JSON.stringify({ code: feed().code });
    const held = request({ port, host: '127.0.0.1', path: '/api/pair', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': body.length, expect: '100-continue' } });
    const answer = once(held, 'response') as Promise<[IncomingMessage]>;
    held.flushHeaders();
    await once(held, 'continue'); // the server has the request and waits for its body

    switchOff();
    held.end(body);
    const [res] = await answer;
    res.resume();
    expect(res.statusCode).toBe(401);
    expect(existsSync(join(dir, 'remote_phones.json'))).toBe(false);
  });

  it('stops once REAPER has quit, keeping its phones, and not while REAPER is only busy', async () => {
    const reaper = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)']); // says nothing, like a long render
    const server = switchOn('run-1', `--reaper-pid=${reaper.pid}`);
    const phone = await pairedPhone();
    await new Promise((r) => setTimeout(r, 1500));
    expect(await phone.status()).toBe(404);

    reaper.kill();
    await once(reaper, 'exit');
    await expect(server).resolves.toBe(0);
    await expect(phone.status()).rejects.toThrow();
    expect(existsSync(join(dir, 'remote_phones.json'))).toBe(true);
  });

  it('takes back a Play REAPER never got to, so the next REAPER does not run it, and leaves other programs’ commands', async () => {
    writeFileSync(join(dir, 'heartbeat.json'), '{}');
    writeFileSync(join(dir, 'command_other.json'), JSON.stringify({ id: 'other', type: 'play' }));
    const reaper = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)']);
    const server = switchOn('run-1', `--reaper-pid=${reaper.pid}`);
    const phone = await pairedPhone();
    const play = phone.post('/api/transport', { action: 'play' }).catch(() => undefined); // hung up on
    await vi.waitFor(() => expect(waiting().map((c) => c.type)).toContain('_navigator_transport'), WAIT);

    reaper.kill();
    await server;
    expect(waiting().map((c) => c.id)).toEqual(['other']);
    await play;
  });

  it('takes back its Play when the terminal it was started in closes, which a switched server survives', async () => {
    writeFileSync(join(dir, 'heartbeat.json'), '{}');
    const byHand = launch();
    const phone = await pairedPhone();
    const play = phone.post('/api/transport', { action: 'play' }).catch(() => undefined); // hung up on
    await vi.waitFor(() => expect(waiting()).toHaveLength(1), WAIT);
    process.emit('SIGHUP', 'SIGHUP');
    await expect(byHand).resolves.toBe(0);
    expect(waiting()).toEqual([]);
    await play;

    switchOn('run-1');
    const other = await pairedPhone();
    process.emit('SIGHUP', 'SIGHUP');
    expect(await other.status()).toBe(404);
  });

  it('takes back its Play when it crashes: main.ts then exits without stopping it', async () => {
    writeFileSync(join(dir, 'heartbeat.json'), '{}');
    switchOn('run-1');
    const phone = await pairedPhone();
    const play = phone.post('/api/transport', { action: 'play' }).catch(() => undefined); // hung up on
    await vi.waitFor(() => expect(waiting()).toHaveLength(1), WAIT);
    process.emit('exit', 1);
    expect(waiting()).toEqual([]);
    switchOff();
    await play;
  });

  it('starts no render for a mix that was still being prepared when it was turned off', async () => {
    writeFileSync(join(dir, 'heartbeat.json'), '{}');
    switchOn('run-1');
    const phone = await pairedPhone();
    await phone.post('/api/mix', {});
    await vi.waitFor(() => expect(waiting().map((c) => c.type)).toEqual(['_navigator_state']), WAIT);

    switchOff();
    const asked: string[] = [];
    const answerAll = () => { // whatever it is asked
      for (const { id, type } of waiting()) {
        asked.push(type);
        rmSync(join(dir, `command_${id}.json`));
        writeFileSync(join(dir, `response_${id}.json`), JSON.stringify({ id, success: true, data: { changes: 'a:1', length: 12 } }));
      }
    };
    answerAll(); // before the server notices and takes the command back
    const reaper = setInterval(answerAll, 5);
    await new Promise((r) => setTimeout(r, 500));
    clearInterval(reaper);
    expect(asked).toEqual(['_navigator_state']);
  });

  it('says in words the switch passes on why it cannot start', async () => {
    await expect(remoteCommand(['--switched=run-1'], join(root, 'gone.html'))).rejects.toThrow(/^Phone remote could not start\. Its page is missing/);
  });

  it('started by hand it runs without the switch, and steps down when the switch starts another', async () => {
    const byHand = launch();
    const phone = await pairedPhone();
    await new Promise((r) => setTimeout(r, 1500)); // past its next look at the switch's files
    expect(await phone.status()).toBe(404);

    switchOn('run-1');
    await expect(byHand).resolves.toBe(0);
    await vi.waitFor(async () => expect(await phone.status()).toBe(404), WAIT); // the new one, which knows the phone
  });
});
