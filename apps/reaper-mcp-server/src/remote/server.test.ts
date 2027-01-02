/** The phone remote's server over real HTTP, with a fake REAPER behind it. */
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addresses } from './command.js';
import { Mix, type Encode } from './mix.js';
import { CODE_TTL_MS, Phones } from './phones.js';
import { createRemoteServer, type Bridge } from './server.js';

/** 1000 bytes whose value is their own position (mod 251), so a wrong offset shows */
const AUDIO = Buffer.from(Array.from({ length: 1000 }, (_, i) => i % 251));

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const c of cleanups.splice(0)) c();
  vi.restoreAllMocks();
});

async function start(standing: { inCharge?: () => boolean; turnedOff?: () => boolean; instances?: () => Map<string, { bridge: Bridge; mix: Mix }> } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'remote-test-'));
  writeFileSync(join(dir, 'page.html'), '<title>Navigator</title>');
  writeFileSync(join(dir, 'mcp_bridge_icon_192.png'), 'icon');
  writeFileSync(join(dir, 'render.wav'), AUDIO);
  const calls: { type: string; params?: Record<string, unknown> }[] = [];
  const reaper = { changes: 'a:1', length: 12, renders: 0, finishRender: null as null | (() => void), holdRender: false, answer: null as null | Awaited<ReturnType<Bridge>> };
  const bridge: Bridge = async (type, params) => {
    calls.push({ type, params });
    if (reaper.answer) return reaper.answer;
    if (type === '_navigator_state' && params?.['sketches']) return { success: true, data: { changes: reaper.changes, resource: dir, projectPath: '' } };
    if (type === '_navigator_state') return { success: true, data: { changes: reaper.changes, playing: false, position: 0 } };
    if (type === '_page_values') {
      const ops = params?.['ops'] as { get?: string }[];
      return { success: true, data: { values: ops.filter((op) => op.get).map((op) => ({ key: op.get, value: op.get === 'status' ? '{"a":"x\\ty"}\tend\n' : '' })) } };
    }
    if (type === '_navigator_feed') return { success: true, data: { length: reaper.length, tracks: [] } };
    if (type === '_navigator_transport') {
      const changesBefore = reaper.changes;
      if (params?.['action'] === 'marker') reaper.changes = 'a:2';
      if (params?.['action'] === 'project') reaper.changes = `${params['id']}:1`;
      return { success: true, data: { changesBefore, changes: reaper.changes, playing: params?.['action'] === 'play' } };
    }
    reaper.renders += 1;
    if (reaper.holdRender) await new Promise<void>((r) => { reaper.finishRender = r; });
    return { success: true, data: { wavPath: join(dir, 'render.wav'), changes: reaper.changes, length: reaper.length } };
  };
  const clock = { now: 1_000_000 };
  const phones = new Phones(join(dir, 'phones.json'), () => clock.now);
  const encode: Encode = async (wav, base) => {
    await copyFile(wav, `${base}.m4a`);
    return { path: `${base}.m4a`, type: 'audio/mp4' };
  };
  const mix = new Mix(bridge, join(dir, 'mixes'), encode);
  const server: Server = createRemoteServer({ bridge, phones, mix, pageFile: join(dir, 'page.html'), ...standing });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  cleanups.push(() => { server.closeAllConnections(); server.close(); rmSync(dir, { recursive: true, force: true }); });

  let cookie = '';
  const get = (path: string, headers: Record<string, string> = {}) => fetch(base + path, { headers: { cookie, ...headers } });
  const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
    fetch(base + path, { method: 'POST', headers: { cookie, 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const pair = async (code = phones.code?.code ?? '') => {
    const res = await post('/api/pair', { code });
    if (res.ok) cookie = (res.headers.get('set-cookie') ?? '').split(';')[0];
    return res;
  };
  const readyMix = async () => {
    await post('/api/mix', {});
    await mix.settled();
    return ((await (await get('/api/state')).json()) as { mix: { id: string; state: string } }).mix;
  };
  return { dir, base, calls, reaper, phones, mix, clock, get, post, pair, readyMix, forget: () => { cookie = ''; } };
}

describe('computer-wide pairing', () => {
  it('keeps multiple takes at one position private to the paired project and instance', async () => {
    const instances = new Map<string, { bridge: Bridge; mix: Mix }>();
    const s = await start({ instances: () => instances });
    const url = '/api/sketches?project=a';
    const save = (data: string, headers = {}) => s.post(url + '&position=32.125', data, { 'content-type': 'application/octet-stream', ...headers });
    expect((await s.get(url)).status).toBe(401);
    expect((await save('ab')).status).toBe(401);
    await s.pair();
    expect((await save('ab', { origin: 'https://example.org' })).status).toBe(403);
    expect((await save('abc')).status).toBe(400);
    const first = await (await save('ab'.repeat(24000))).json() as { id: string };
    const second = await (await save('cd'.repeat(12000))).json() as { id: string };
    expect(first).toMatchObject({ position: 32.125, duration: 1 });
    expect(second.id).not.toBe(first.id);
    expect(first).not.toHaveProperty('path');
    expect(await (await s.get(url)).json()).toEqual({ takes: [first, second] });
    const play = url + '&id=' + first.id;
    const wav = Buffer.from(await (await s.get(play)).arrayBuffer());
    expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
    expect(wav.readUInt32LE(24)).toBe(24000);
    expect(wav.subarray(44)).toEqual(Buffer.from('ab'.repeat(24000)));
    expect(await (await s.get(url + '&id=' + second.id, { range: 'bytes=44-47' })).text()).toBe('cdcd');
    instances.set('other', { mix: s.mix, bridge: async () => ({ success: true, data: { changes: 'a:1', resource: join(s.dir, 'other'), projectPath: '' } }) });
    expect((await s.get(play + '&instance=other')).status).toBe(404);
    s.reaper.changes = 'b:1';
    expect((await save('ef')).status).toBe(409);
    expect(await (await s.get('/api/sketches?project=b')).json()).toEqual({ takes: [] });
    s.forget();
    expect((await s.get(play)).status).toBe(401);
  });

  it('discovers running instances after pairing and isolates their songs, controls and audio', async () => {
    const instances = new Map<string, { bridge: Bridge; mix: Mix }>();
    const s = await start({ instances: () => instances });
    const target = '?instance=studio';
    expect((await s.get('/api/state' + target)).status).toBe(401);
    await s.pair();
    const original = await s.readyMix();
    let position = 3;
    const bridge: Bridge = async (type, params) => {
      if (type === '_navigator_feed') return { success: true, data: { project: 'Demo', changes: 'a:1' } };
      if (type === '_navigator_render') return { success: true, data: { changes: 'a:1', length: 7, wavPath: join(s.dir, 'render.wav') } };
      if (params?.['action'] === 'seek') position = Number(params['position']);
      return { success: true, data: { changesBefore: 'a:1', changes: 'a:1', position, projects: [{ id: 'a', name: 'Demo' }] } };
    };
    const mix = new Mix(bridge, join(s.dir, 'studio'), async (path) => ({ path, type: 'audio/wav' }));
    instances.set('studio', { bridge, mix });
    s.reaper.answer = { success: true, data: { changes: 'a:1', projects: [{ id: 'a', name: 'Main' }] } };
    const state = async (query = '') => (await s.get('/api/state' + query)).json() as Promise<{
      transport: { projects: { name: string; instance: string }[] }; mix: { id: string; length: number };
    }>;
    expect((await state()).transport.projects).toEqual([{ id: 'a', name: 'Main', instance: 'default' }, { id: 'a', name: 'Demo', instance: 'studio' }]);
    expect(await (await s.get('/api/song' + target)).json()).toMatchObject({ project: 'Demo' });
    const result = await s.post('/api/transport' + target, { action: 'seek', position: 6 });
    expect(await result.json()).toMatchObject({ transport: { position: 6 }, mix: { state: 'none' } });
    expect((await s.get('/api/mix/' + original.id + target)).status).toBe(404);
    await s.post('/api/mix' + target, {});
    await mix.settled();
    const demo = (await state(target)).mix;
    expect(demo.length).toBe(7);
    expect((await s.get('/api/mix/' + demo.id + target, { range: 'bytes=0-1' })).status).toBe(206);
    expect((await state()).mix.id).toBe(original.id);
    instances.clear();
    const before = s.calls.length;
    expect((await s.post('/api/transport' + target, { action: 'play' })).status).toBe(409);
    expect(s.calls).toHaveLength(before);
    expect((await state()).transport.projects).toHaveLength(1);
  });
});

const PAGE = { 'x-reaper-mcp-page': '1' };

describe('the bridge page on the phone', () => {
  const ASK = '/_/SET/EXTSTATE/MCPBridge/ui_seen/17;SET/EXTSTATEPERSIST/MCPBridge/cfg_readonly/1;GET/EXTSTATE/MCPBridge/status;GET/EXTSTATE/MCPBridge/history';

  it('opens for a paired phone, and sends any other to pair', async () => {
    const s = await start();
    const res = await s.get('/bridge', {});
    expect(res.url).toBe(`${s.base}/phone`);
    await s.pair();
    const open = await s.get('/bridge');
    expect(open.url).toBe(`${s.base}/bridge`);
    expect(await open.text()).toContain('<title>');
  });

  it('carries its reads and writes, and answers as REAPER’s web interface does', async () => {
    const s = await start();
    await s.pair();
    const res = await s.get(ASK, PAGE);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('EXTSTATE\tMCPBridge\tstatus\t{"a":"x\\\\ty"}\\tend\\n\nEXTSTATE\tMCPBridge\thistory\t\n');
    expect(s.calls).toEqual([{ type: '_page_values', params: { ops: [
      { set: 'ui_seen', value: '17', persist: false }, { set: 'cfg_readonly', value: '1', persist: true }, { get: 'status' }, { get: 'history' },
    ] } }]);
  });

  it('asks REAPER for nothing without the cookie', async () => {
    const s = await start();
    expect((await s.get(ASK, PAGE)).status).toBe(401);
    expect(s.calls).toEqual([]);
  });

  it('refuses a request with the cookie that the bridge page did not make', async () => {
    const s = await start();
    await s.pair();
    expect((await s.get(ASK)).status).toBe(403);
    expect(s.calls).toEqual([]);
  });

  it('does not take a paired phone for an unpaired one while another server takes over', async () => {
    let inCharge = true;
    let turnedOff = false;
    const s = await start({ inCharge: () => inCharge, turnedOff: () => turnedOff });
    await s.pair();
    inCharge = false;
    expect((await s.get(ASK, PAGE)).status).toBe(503);
    expect((await s.get('/bridge')).url).toBe(`${s.base}/bridge`);
    expect(s.calls).toEqual([]);
    turnedOff = true;
    expect((await s.get(ASK, PAGE)).status).toBe(401);
    turnedOff = false;
    s.forget();
    expect((await s.get(ASK, PAGE)).status).toBe(401);
  });

  it.each(['40044', 'TRANSPORT', 'SET/EXTSTATE/Other/key/1', 'GET/EXTSTATE/Other/key', 'SET/TRACK/1/VOL/0', 'GET/EXTSTATE/MCPBridge/status;1007', 'SET/EXTSTATE/MCPBridge/a/%3B40044', ''])('refuses %j, which the page never asks for', async (command) => {
    const s = await start();
    await s.pair();
    expect((await s.get(`/_/${command}`, PAGE)).status).toBe(400);
    expect(s.calls).toEqual([]);
  });

  it('says so instead of waiting while REAPER renders or does not answer', async () => {
    const s = await start();
    await s.pair();
    s.reaper.answer = { success: false, unreachable: true, error: 'timed out in /Users/x' };
    const gone = await s.get(ASK, PAGE);
    expect(gone.status).toBe(503);
    expect(await gone.text()).not.toContain('/Users');
    s.reaper.answer = null;
    s.reaper.holdRender = true;
    await s.post('/api/mix', {});
    await vi.waitFor(() => expect(s.reaper.finishRender).not.toBeNull());
    s.calls.length = 0;
    expect((await s.get(ASK, PAGE)).status).toBe(503);
    expect(s.calls).toEqual([]);
    s.reaper.finishRender?.();
    await s.mix.settled();
  });
});

describe('pairing', () => {
  it('a code pairs one phone, which then reaches REAPER', async () => {
    const s = await start();
    const code = s.phones.code!.code;
    const res = await s.pair(code);
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toMatch(/HttpOnly; SameSite=Strict/);
    expect((await s.get('/api/song')).status).toBe(200);
    s.forget();
    expect((await s.pair(code)).status).toBe(403);
  });

  it('takes the code as people type it', async () => {
    const s = await start();
    const code = s.phones.code!.code;
    expect((await s.pair(` ${code.slice(0, 4).toLowerCase()}-${code.slice(4)} `)).status).toBe(200);
  });

  it('a code stops working after ten minutes', async () => {
    const s = await start();
    const code = s.phones.code!.code;
    s.clock.now += CODE_TTL_MS;
    expect((await s.pair(code)).status).toBe(403);
    expect(s.phones.code).toBeNull();
  });

  it('five wrong codes lock the right one out until there is a new one', async () => {
    const s = await start();
    const code = s.phones.code!.code;
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) statuses.push((await s.pair('WRONGONE')).status);
    expect(statuses).toEqual([403, 403, 403, 403, 429]);
    expect((await s.pair(code)).status).toBe(429);
    s.phones.newCode();
    expect((await s.pair()).status).toBe(200);
  });

  it.each([
    ['GET', '/api/song'], ['GET', '/api/state'], ['POST', '/api/transport'], ['POST', '/api/mix'], ['GET', '/api/mix/abc'], ['GET', '/api/else'],
  ])('%s %s answers 401 to a phone that is not paired, and REAPER hears nothing', async (method, path) => {
    const s = await start();
    const res = method === 'GET' ? await s.get(path, { cookie: `${s.phones.cookie}=guess` }) : await s.post(path, { action: 'play' });
    expect(res.status).toBe(401);
    expect(s.calls).toEqual([]);
  });

  it('a phone paired with a second REAPER on this computer stays paired with the first', async () => {
    const first = await start();
    const second = await start();
    const jar = new Map<string, string>(); // as a browser keeps them: by name, for every port of the host
    for (const s of [first, second]) {
      const [name, value] = (await s.pair()).headers.get('set-cookie')!.split(';')[0].split('=');
      jar.set(name, value);
    }
    const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join('; ');
    expect((await first.get('/api/song', { cookie })).status).toBe(200);
    expect((await second.get('/api/song', { cookie })).status).toBe(200);
  });

  it('a paired phone stays paired when the server restarts, and its secret is not in the file', async () => {
    const s = await start();
    const secret = (await s.pair()).headers.get('set-cookie')!.split(';')[0].split('=')[1];
    expect(new Phones(join(s.dir, 'phones.json')).knows(secret)).toBe(true);
    expect(readFileSync(join(s.dir, 'phones.json'), 'utf8')).not.toContain(secret);
  });
});

it('serves the page and the icon it links to a phone that is not paired yet', async () => {
  const s = await start();
  expect(await (await s.get('/phone')).text()).toContain('Navigator');
  const icon = await s.get('/mcp_bridge_icon_192.png');
  expect(icon.status).toBe(200);
  expect(icon.headers.get('content-type')).toBe('image/png');
});

it('gives a phone all it needs to add the page as a home-screen app', async () => {
  const s = await start();
  const ui = new URL('../../../bridge-ui/', import.meta.url);
  for (const f of ['mcp_bridge.webmanifest', 'mcp_bridge_icon_192.png', 'mcp_bridge_icon_512.png']) copyFileSync(new URL(`public/${f}`, ui), join(s.dir, f));
  const linked = [...readFileSync(new URL('mcp_bridge.html', ui), 'utf8').matchAll(/<link [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(linked).toContain('/mcp_bridge.webmanifest');
  for (const href of linked) expect((await s.get(href)).status, href).toBe(200);

  const res = await s.get('/mcp_bridge.webmanifest');
  expect(res.headers.get('content-type')).toBe('application/manifest+json');
  const app = await res.json() as { icons: { src: string; sizes: string }[] };
  expect(app).toMatchObject({ name: 'REAPER Navigator', display: 'standalone', start_url: '/phone', scope: '/', id: '/phone' });
  expect(app.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
  for (const { src, sizes } of app.icons) {
    const png = Buffer.from(await (await s.get(src)).arrayBuffer());
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, src).toBe(sizes); // the PNG header's own size
  }
});

describe('ranges', () => {
  it.each([
    ['bytes=0-1', 0, 1],
    ['bytes=300-699', 300, 699],
    ['bytes=990-', 990, 999],
    ['bytes=-10', 990, 999],
    ['bytes=900-5000', 900, 999],
  ])('%s answers exactly those bytes', async (range, first, last) => {
    const s = await start();
    await s.pair();
    const { id } = await s.readyMix();
    const res = await s.get(`/api/mix/${id}`, { range });
    expect(res.status).toBe(206);
    expect(res.headers.get('content-range')).toBe(`bytes ${first}-${last}/1000`);
    expect(res.headers.get('content-length')).toBe(String(last - first + 1));
    expect(Buffer.from(await res.arrayBuffer()).equals(AUDIO.subarray(first, last + 1))).toBe(true);
  });

  it('answers the whole file without a range, and says ranges work', async () => {
    const s = await start();
    await s.pair();
    const { id } = await s.readyMix();
    const res = await s.get(`/api/mix/${id}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('accept-ranges')).toBe('bytes');
    expect(res.headers.get('content-type')).toBe('audio/mp4');
    expect(Buffer.from(await res.arrayBuffer()).equals(AUDIO)).toBe(true);
  });

  it('answers 416 past the end', async () => {
    const s = await start();
    await s.pair();
    const { id } = await s.readyMix();
    const res = await s.get(`/api/mix/${id}`, { range: 'bytes=1000-' });
    expect(res.status).toBe(416);
    expect(res.headers.get('content-range')).toBe('bytes */1000');
  });
});

describe('one render', () => {
  it('two requests at once render once, and the phone hears that it is rendering', async () => {
    const s = await start();
    await s.pair();
    s.reaper.holdRender = true;
    await Promise.all([s.post('/api/mix', {}), s.post('/api/mix', {})]);
    await vi.waitFor(() => expect(s.reaper.finishRender).not.toBeNull());
    expect(await (await s.get('/api/state')).json()).toEqual({ instance: 'default', transport: null, mix: { state: 'rendering' } });
    s.reaper.finishRender!();
    await s.mix.settled();
    expect(s.reaper.renders).toBe(1);
    expect(await (await s.get('/api/state')).json()).toMatchObject({ mix: { state: 'ready', length: 12, bytes: 1000 } });
  });

  it('keeps the file while the song is the same, and renders again once it changed', async () => {
    const s = await start();
    await s.pair();
    const first = await s.readyMix();
    expect((await s.readyMix()).id).toBe(first.id);
    expect(s.reaper.renders).toBe(1);
    s.reaper.changes = 'a:2';
    const second = await s.readyMix();
    expect(s.reaper.renders).toBe(2);
    expect(second.id).not.toBe(first.id);
    expect((await s.get(`/api/mix/${first.id}`)).status).toBe(404);
  });

  it('keeps the song it rendered when another project is opened right after', async () => {
    const s = await start();
    await s.pair();
    s.reaper.holdRender = true;
    await s.post('/api/mix', {});
    await vi.waitFor(() => expect(s.reaper.finishRender).not.toBeNull());
    s.reaper.finishRender!();
    await Promise.resolve(); // the render has answered
    s.reaper.changes = 'a:2';
    await s.mix.settled();
    expect(s.mix.status()).toMatchObject({ state: 'ready', changes: 'a:1' });
  });

  it('has the length of the project it rendered, not of the one open when it was asked for', async () => {
    const s = await start();
    await s.pair();
    s.reaper.holdRender = true;
    await s.post('/api/mix', {});
    await vi.waitFor(() => expect(s.reaper.finishRender).not.toBeNull());
    Object.assign(s.reaper, { length: 30, changes: 'b:1' }); // the tab changed before REAPER took the render
    s.reaper.finishRender!();
    await s.mix.settled();
    expect(s.mix.status()).toMatchObject({ state: 'ready', length: 30, changes: 'b:1' });
  });

  it('the length of the project being zero, there is nothing to play', async () => {
    const s = await start();
    await s.pair();
    s.reaper.length = 0;
    await s.post('/api/mix', {});
    await s.mix.settled();
    expect(s.mix.status()).toEqual({ state: 'failed', error: 'The project is empty, so there is nothing to play.' });
  });

  it('a marker set from the phone does not make the mix old', async () => {
    const s = await start();
    await s.pair();
    const { id } = await s.readyMix();
    await s.post('/api/transport', { action: 'marker', position: 3 });
    expect((await s.readyMix()).id).toBe(id);
    expect(s.reaper.renders).toBe(1);
  });

  it('reports a failed render in plain words and the next try works', async () => {
    const s = await start();
    await s.pair();
    s.reaper.answer = { success: false, error: 'Render failed: /Users/me/Secret Song.rpp', unreachable: false };
    await s.post('/api/mix', {});
    await s.mix.settled();
    expect(s.mix.status()).toEqual({ state: 'failed', error: 'REAPER could not render the mix. Look at REAPER on the computer for a message.' });
    s.reaper.answer = null;
    expect((await s.readyMix()).state).toBe('ready');
  });
});

describe('project switch', () => {
  it('answers with the new project, and the old one’s mix stays the old one’s', async () => {
    const s = await start();
    await s.pair();
    const { id } = await s.readyMix();
    const res = await s.post('/api/transport', { action: 'project', id: 'b' });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ transport: { changes: 'b:1' }, mix: { id, changes: 'a:1' } });
    expect((await s.readyMix()).id).not.toBe(id);
    expect(s.reaper.renders).toBe(2);
  });

  it('leaves the old one’s failed render behind', async () => {
    const s = await start();
    await s.pair();
    s.reaper.length = 0;
    await s.post('/api/mix', {});
    await s.mix.settled();
    expect(await (await s.post('/api/transport', { action: 'project', id: 'b' })).json()).toMatchObject({ mix: { state: 'none' } });
  });

  it('on the computer leaves the old one’s failed render behind too, and an edit does not', async () => {
    const s = await start();
    await s.pair();
    s.reaper.length = 0;
    await s.post('/api/mix', {});
    await s.mix.settled();
    const mix = async () => ((await (await s.get('/api/state')).json()) as { mix: { state: string } }).mix.state;
    s.reaper.changes = 'a:2';
    expect(await mix()).toBe('failed');
    s.reaper.changes = 'b:1';
    expect(await mix()).toBe('none');
  });
});

describe('refuses', () => {
  it.each([
    ['not JSON', 'play'],
    ['an unknown action', { action: 'record' }],
    ['a negative position', { action: 'seek', position: -1 }],
    ['a position that is text', { action: 'seek', position: '4' }],
    ['half a loop', { action: 'loop', start: 4 }],
    ['a loop that ends before it starts', { action: 'loop', start: 4, end: 2 }],
    ['a project switch without a project', { action: 'project', id: '' }],
    ['fields the page does not send', { action: 'play', type: '_log_result' }],
    ['a body past the limit', { action: 'marker', position: 1, name: 'x'.repeat(5000) }],
  ])('%s with 400, and REAPER hears nothing', async (_what, body) => {
    const s = await start();
    await s.pair();
    expect((await s.post('/api/transport', body)).status).toBe(400);
    expect(s.calls).toEqual([]);
  });

  it('another site, and a form another site could post', async () => {
    const s = await start();
    await s.pair();
    expect((await s.post('/api/transport', { action: 'play' }, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await s.post('/api/transport', { action: 'play' }, { origin: 'null' })).status).toBe(403);
    expect((await s.post('/api/transport', { action: 'play' }, { 'content-type': 'text/plain' })).status).toBe(400);
    expect(s.calls).toEqual([]);
    expect((await s.post('/api/transport', { action: 'play' }, { origin: s.base })).status).toBe(200);
  });

  it('says REAPER is not answering with 503, without the bridge’s own text', async () => {
    const s = await start();
    await s.pair();
    s.reaper.answer = { success: false, error: 'Timeout: no response from REAPER Lua bridge after 3000ms', unreachable: true };
    const res = await s.post('/api/transport', { action: 'play' });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: { code: 'reaper_unreachable', message: 'REAPER is not answering. Check that it is open on the computer.' } });
  });

  it('keeps a crash’s path and line off the phone, and passes a refusal on', async () => {
    const s = await start();
    await s.pair();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    s.reaper.answer = { success: false, error: 'Handler error: /Users/me/Library/mcp_navigator_lib.lua:12: boom' };
    const crash = await s.get('/api/song');
    expect(crash.status).toBe(502);
    expect(await crash.text()).not.toContain('/Users');
    s.reaper.answer = { success: false, error: 'REAPER is recording, so the phone leaves the transport alone.' };
    expect(await (await s.get('/api/song')).json()).toMatchObject({ error: { message: 'REAPER is recording, so the phone leaves the transport alone.' } });
  });
});

describe('addresses', () => {
  const ip = (address: string, internal = false) => [{ address, internal, family: 'IPv4' as const, netmask: '', mac: '', cidr: null }];

  it('offers the home network, an iPhone hotspot and Tailscale, not other tunnels or virtual machines', () => {
    expect(addresses(8097, undefined, { lo0: ip('127.0.0.1', true), en0: ip('192.168.86.234'), en5: ip('172.20.10.2'), utun4: ip('100.76.12.64'), utun6: ip('10.2.0.2'), bridge100: ip('192.168.64.1') })).toEqual([
      { url: 'http://192.168.86.234:8097/phone', kind: 'network' },
      { url: 'http://172.20.10.2:8097/phone', kind: 'network' },
      { url: 'http://100.76.12.64:8097/phone', kind: 'tailscale' },
    ]);
  });

  it('offers the computer by its name first, where a phone on the same network can look it up', () => {
    const name = 'Studio-Mac.local';
    expect(addresses(8098, name, { utun4: ip('100.76.12.64'), en0: ip('192.168.86.234') }).map((a) => a.url)).toEqual([
      'http://Studio-Mac.local:8098/phone', 'http://192.168.86.234:8098/phone', 'http://100.76.12.64:8098/phone',
    ]);
    expect(addresses(8098, name, { utun4: ip('100.76.12.64') })).toEqual([{ url: 'http://100.76.12.64:8098/phone', kind: 'tailscale' }]);
    expect(addresses(8098, name, { lo0: ip('127.0.0.1', true) })).toEqual([]);
  });
});
