/**
 * The phone remote's HTTP server: the Navigator page, and the few calls it makes. REAPER's own web interface is never
 * involved, because it leaks a socket whenever a client hangs up and cannot answer the byte ranges iOS asks audio in.
 *
 *   GET  /phone            the page (the bridge page's build, which draws the Navigator at this address)
 *   GET  /mcp_bridge.webmanifest, /mcp_bridge_icon_*.png   what a phone needs to put the page on its home screen
 *   GET  /bridge           the same build as the whole bridge page, for a paired phone; anyone else goes to /phone to pair
 *   GET  /_/…              that page's reads and writes, as it sends them to REAPER's web interface on the computer
 *   POST /api/pair         { code } → a cookie for this phone
 *   GET  /api/song         the song map          GET /api/state   the transport, and how the mix is doing
 *   POST /api/transport    { action, … }         POST /api/mix    render the mix if it is not current
 *   GET  /api/mix/<id>     the audio, with byte ranges
 */
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream';
import { z } from 'zod/v4';
import type { Mix, MixFile } from './mix.js';
import type { Phones } from './phones.js';
import { listTakes, MAX_PCM, saveTake, sketchFolder, sketchState } from './sketches.js';

/** A bridge command; `unreachable` tells "REAPER is not answering" from "REAPER said no". */
export type Bridge = (type: string, params?: Record<string, unknown>, timeoutMs?: number) => Promise<{ success: boolean; data?: unknown; error?: string; unreachable?: boolean }>;

/** What the page links; built next to it */
const ICONS = ['mcp_bridge_icon_192.png', 'mcp_bridge_icon_512.png'];
const MANIFEST = 'mcp_bridge.webmanifest';
/** The page is the bridge page's build and links its manifest: here that one opens the Navigator, with the same icons and colours */
const PHONE_APP = {
  name: 'REAPER Navigator', short_name: 'Navigator', description: 'See, steer and hear the song in REAPER from your phone',
  id: '/phone', start_url: '/phone', scope: '/', // the bridge page opens inside the app too
};
/** PHONE_PAGE_HEADER in apps/bridge-ui/src/lib/links.ts */
const PAGE_HEADER = 'x-reaper-mcp-page';
const MAX_BODY = 4096;
const STATE_TIMEOUT_MS = 3000;

const seconds = z.number().min(0).max(1e7);
const TransportBody = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('play'), position: seconds.optional() }),
  z.strictObject({ action: z.literal('pause') }),
  z.strictObject({ action: z.literal('seek'), position: seconds }),
  z.strictObject({ action: z.literal('repeat'), on: z.boolean() }),
  z.strictObject({ action: z.literal('loop'), start: seconds.optional(), end: seconds.optional() })
    .refine((b) => (b.start === undefined) === (b.end === undefined) && (b.start === undefined || b.end! > b.start)),
  z.strictObject({ action: z.literal('marker'), position: seconds, name: z.string().max(200).optional() }),
  z.strictObject({ action: z.literal('project'), id: z.string().min(1).max(1000) }),
]);
const PairBody = z.strictObject({ code: z.string().min(1).max(64) });

/** An answer that is not the one asked for; `message` is shown on the phone */
class Refusal extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

type PageOp = { get: string } | { set: string; value: string; persist: boolean };

/** The page's requests to REAPER's web interface (`/_/SET/EXTSTATE/MCPBridge/…;GET/EXTSTATE/MCPBridge/…`): the bridge's own values, and no other web command */
function pageOps(commands: string): PageOp[] {
  return commands.split(';').map((command) => {
    const m = /^(?:GET\/EXTSTATE\/MCPBridge\/([a-z0-9_]+)|SET\/EXTSTATE(PERSIST)?\/MCPBridge\/([a-z0-9_]+)\/([\w.-]*))$/.exec(command);
    if (!m) throw new Refusal(400, 'bad_request', 'The request is not one this page makes.');
    return m[1] ? { get: m[1] } : { set: m[3], value: m[4], persist: m[2] !== undefined };
  });
}

const PAIR_REFUSED = {
  wrong: [403, 'That code is not right. Check it on the computer.'],
  expired: [403, 'That code was used or has expired. Get a new one on the computer.'],
  locked: [429, 'Too many wrong codes. Get a new one on the computer.'],
} as const;

export interface Target { bridge: Bridge; mix: Mix }
interface State { changes: string; projects?: { id: string; name: string }[] }

/** @param inCharge - False from the moment the remote is turned off or another server took over; no phone gets in after that.
 *  @param turnedOff - Tells the first from the second, which the phones stay paired through. */
export function createRemoteServer({ bridge, phones, mix, pageFile, inCharge = () => true, turnedOff = () => false, instances, host = 'default' }: Target & {
  phones: Phones; pageFile: string; inCharge?: () => boolean; turnedOff?: () => boolean; instances?: () => Map<string, Target>; host?: string;
}): Server {
  const ask = async (bridge: Bridge, type: string, params?: Record<string, unknown>, timeoutMs?: number): Promise<unknown> => {
    const res = await bridge(type, params, timeoutMs);
    if (res.success) return res.data;
    if (res.unreachable) throw new Refusal(503, 'reaper_unreachable', 'REAPER is not answering. Check that it is open on the computer.');
    // The bridge's own faults name files on this computer; a refusal is written for a person
    if (!res.error || /^(Handler error|Internal error|Unknown command type|Bridge outdated)/.test(res.error)) {
      console.error('[reaper-mcp remote]', res.error);
      throw new Refusal(502, 'bridge_failed', 'REAPER could not do that. Restarting REAPER on the computer may help.');
    }
    throw new Refusal(409, 'refused', res.error);
  };

  const api: Record<string, (target: Target, body: string) => Promise<{ transport?: State | null; mix: unknown }>> = {
    'GET /api/state': async ({ bridge, mix }) => {
      const status = mix.status();
      // A render keeps REAPER from answering: say so instead of reporting it gone
      if (status.state === 'rendering') return { transport: null, mix: status };
      const transport = await ask(bridge, '_navigator_state', {}, STATE_TIMEOUT_MS) as State;
      mix.opened(transport.changes);
      return { transport, mix: mix.status() };
    },
    'POST /api/transport': async ({ bridge, mix }, body) => {
      const command = parseJson(body, TransportBody);
      const state = await ask(bridge, '_navigator_transport', command, STATE_TIMEOUT_MS) as State & { changesBefore: string };
      // Another project is another song, so the mix does not follow there
      mix.opened(state.changes);
      if (command.action !== 'project') mix.follow(state.changesBefore, state.changes);
      return { transport: state, mix: mix.status() };
    },
    'POST /api/mix': async ({ mix }, body) => {
      parseJson(body, z.strictObject({}));
      await mix.prepare();
      return { mix: mix.status() };
    },
  };

  const pageValues = async (commands: string): Promise<string> => {
    const ops = pageOps(commands);
    // Asked now, it would wait in REAPER's queue until the render ends
    if (mix.status().state === 'rendering') throw new Refusal(503, 'rendering', 'REAPER is rendering the mix. Wait until it is done.');
    const { values } = await ask(bridge, '_page_values', { ops }, STATE_TIMEOUT_MS) as { values: { key: string; value: string }[] | Record<string, never> };
    const escapes: Record<string, string> = { '\\': '\\\\', '\t': '\\t', '\n': '\\n' };
    // An empty Lua table can arrive as {}
    return (Array.isArray(values) ? values : []).map(({ key, value }) => `EXTSTATE\tMCPBridge\t${key}\t${value.replace(/[\\\t\n]/g, (c) => escapes[c])}\n`).join('');
  };
  const sendPage = async (res: ServerResponse): Promise<void> => {
    const page = await readFile(pageFile);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' }).end(page);
  };
  const paired = (req: IncomingMessage) => phones.knows(cookieOf(req, phones.cookie));

  return createServer((req, res) => {
    handle(req, res).catch((err: unknown) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      const r = err instanceof Refusal ? err : new Refusal(500, 'internal', 'Something went wrong on the computer.');
      if (!(err instanceof Refusal)) console.error('[reaper-mcp remote]', err);
      sendJson(res, r.status, { error: { code: r.code, message: r.message } });
    });
  });

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const [path, ...search] = (req.url ?? '/').split('?');
    if (path === '/') return void res.writeHead(302, { location: '/phone' }).end();
    if (path === '/phone' && req.method === 'GET') return sendPage(res);
    if (path === '/bridge' && req.method === 'GET') {
      if (!paired(req)) return void res.writeHead(302, { location: '/phone', 'cache-control': 'no-store' }).end();
      return sendPage(res);
    }
    // These GETs write: another site's arrive without the SameSite=Strict cookie, and those from another port of this computer without the page's header
    if (path.startsWith('/_/') && req.method === 'GET') {
      if (!paired(req) || turnedOff()) throw new Refusal(401, 'not_paired', 'Pair this phone first.');
      if (!req.headers[PAGE_HEADER]) throw new Refusal(403, 'cross_site', 'This request did not come from the bridge page.');
      // Not 401: a restart puts a new server in this one's place, and the phone stays paired with it
      if (!inCharge()) throw new Refusal(503, 'restarting', 'The phone remote is restarting.');
      const body = await pageValues(path.slice(3));
      return void res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end(body);
    }
    if (path === `/${MANIFEST}` && req.method === 'GET') {
      const shared = JSON.parse(await readFile(join(dirname(pageFile), MANIFEST), 'utf8')) as object;
      return void res.writeHead(200, { 'content-type': 'application/manifest+json', 'cache-control': 'no-cache' }).end(JSON.stringify({ ...shared, ...PHONE_APP }));
    }
    const iconName = ICONS.find((name) => path === `/${name}`);
    if (iconName && req.method === 'GET') {
      const icon = await readFile(join(dirname(pageFile), iconName));
      return void res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'max-age=86400' }).end(icon);
    }
    if (!path.startsWith('/api/')) throw new Refusal(404, 'not_found', 'There is nothing here.');

    const upload = path === '/api/sketches' && req.method === 'POST';
    if (req.method === 'POST') refuseCrossSite(req, upload);
    if (upload && (!inCharge() || !paired(req))) throw new Refusal(401, 'not_paired', 'Pair this phone first.');
    const pcm = upload ? await readBody(req, MAX_PCM) : null;
    const body = req.method === 'POST' && !upload ? (await readBody(req, MAX_BODY)).toString('utf8') : '';
    // After the body, which a phone can hold open while the remote is turned off; nothing below waits before it acts
    if (!inCharge()) throw new Refusal(401, 'not_paired', 'The phone remote was turned off on the computer.');
    if (path === '/api/pair' && req.method === 'POST') {
      const result = phones.pair(parseJson(body, PairBody).code);
      if (!result.ok) throw new Refusal(PAIR_REFUSED[result.reason][0], result.reason, PAIR_REFUSED[result.reason][1]);
      // No Secure: the page is plain http on the home network; Tailscale encrypts the rest
      res.setHeader('set-cookie', `${phones.cookie}=${result.token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000`);
      return sendJson(res, 200, { paired: true });
    }
    if (!phones.knows(cookieOf(req, phones.cookie))) throw new Refusal(401, 'not_paired', 'Pair this phone first.');

    const targets = new Map<string, Target>([[host, { bridge, mix }], ...(instances?.() ?? [])]);
    const query = new URLSearchParams(search.join('?'));
    const instance = query.get('instance') ?? host;
    const target = targets.get(instance);
    if (!target || query.getAll('instance').length > 1) throw new Refusal(409, 'instance_gone', 'That REAPER instance is no longer available.');
    if (path === '/api/sketches' && (upload || req.method === 'GET' || req.method === 'HEAD')) {
      const state = sketchState.safeParse(await ask(target.bridge, '_navigator_state', { sketches: true }, STATE_TIMEOUT_MS));
      if (!state.success) throw new Refusal(503, 'outdated', 'Update the REAPER bridge to use voice sketches.');
      const { project, dir } = sketchFolder(state.data);
      if (query.get('project') !== project) throw new Refusal(409, 'project_changed', 'Select the original project and try again.');
      if (!inCharge() || !paired(req)) throw new Refusal(401, 'not_paired', 'Pair this phone first.');
      if (pcm) {
        const position = query.get('position');
        if (!position?.trim() || !seconds.safeParse(Number(position)).success || !pcm.length || pcm.length % 2) {
          throw new Refusal(400, 'bad_request', 'Check the recording and its start time.');
        }
        return sendJson(res, 200, await saveTake(dir, Number(position), pcm));
      }
      const files = await listTakes(dir);
      if (!query.has('id')) return sendJson(res, 200, { takes: files.map(f => f.take) });
      const file = files.find(f => f.take.id === query.get('id'));
      if (!file) throw new Refusal(404, 'not_found', 'That take is no longer available.');
      return sendFile(req, res, { ...file, type: 'audio/wav' });
    }
    if (path === '/api/song' && req.method === 'GET') return sendJson(res, 200, await ask(target.bridge, '_navigator_feed'));
    const mixId = /^\/api\/mix\/([\w-]+)$/.exec(path)?.[1];
    if (mixId && (req.method === 'GET' || req.method === 'HEAD')) {
      const file = target.mix.file(mixId);
      if (!file) throw new Refusal(404, 'not_found', 'This mix was replaced by a newer one.');
      return sendFile(req, res, file);
    }
    const route = api[`${req.method} ${path}`];
    if (!route) throw new Refusal(404, 'not_found', 'There is nothing here.');
    const result = await route(target, body);
    if (!result.transport?.projects) return sendJson(res, 200, { ...result, instance });
    const transport = result.transport;
    // A slow or rendering neighbour must not block the selected REAPER for the full command timeout.
    const groups = await Promise.all([...targets].map(async ([name, other]) => {
      if (other.mix.status().state === 'rendering') return [];
      const state = other === target ? transport : await ask(other.bridge, '_navigator_state', {}, 400).catch(() => null) as State | null;
      return state?.projects?.map((p) => ({ ...p, instance: name })) ?? [];
    }));
    sendJson(res, 200, { ...result, instance, transport: { ...transport, projects: groups.flat() } });
  }
}

/** Both accepted content types require a preflight from another origin. */
function refuseCrossSite(req: IncomingMessage, upload: boolean): void {
  const origin = req.headers.origin;
  let sameSite = true;
  try {
    sameSite = origin === undefined || new URL(origin).host === req.headers.host;
  } catch {
    sameSite = false; // "null": a sandboxed page or a file
  }
  if (!sameSite) throw new Refusal(403, 'cross_site', 'This request came from another site.');
  const type = req.headers['content-type']?.split(';')[0].trim();
  if (type !== (upload ? 'application/octet-stream' : 'application/json')) throw new Refusal(400, 'bad_request', upload ? 'Expected audio.' : 'Expected JSON.');
}

async function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > limit) throw new Refusal(400, 'bad_request', 'The request is too long.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseJson<T>(body: string, schema: z.ZodType<T>): T {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    throw new Refusal(400, 'bad_request', 'The request is not valid JSON.');
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Refusal(400, 'bad_request', 'The request is not one this page makes.');
  return parsed.data;
}

function cookieOf(req: IncomingMessage, wanted: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [name, value] = part.trim().split('=');
    if (name === wanted) return value;
  }
  return undefined;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body));
}

/** One byte range as [first, last]; null for no (or an unusable) Range header, 'outside' when the file has none of it. */
export function byteRange(header: string | undefined, size: number): [number, number] | null | 'outside' {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? '');
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (m[1] === '') {
    const last = Number(m[2]);
    return last === 0 ? 'outside' : [Math.max(0, size - last), size - 1];
  }
  const first = Number(m[1]);
  const last = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (m[2] !== '' && Number(m[2]) < first) return null;
  return first >= size ? 'outside' : [first, last];
}

function sendFile(req: IncomingMessage, res: ServerResponse, file: Pick<MixFile, 'type' | 'bytes' | 'path'>): void {
  const headers = { 'content-type': file.type, 'accept-ranges': 'bytes', 'cache-control': file.type === 'audio/wav' ? 'no-store' : 'private, max-age=86400' };
  const range = byteRange(req.headers.range, file.bytes);
  if (range === 'outside') return void res.writeHead(416, { 'content-range': `bytes */${file.bytes}` }).end();
  const [first, last] = range ?? [0, file.bytes - 1];
  res.writeHead(range ? 206 : 200, {
    ...headers,
    'content-length': last - first + 1,
    ...(range ? { 'content-range': `bytes ${first}-${last}/${file.bytes}` } : {}),
  });
  if (req.method === 'HEAD') return void res.end();
  // A phone that moves away hangs up mid-file: pipeline closes the file then
  pipeline(createReadStream(file.path, { start: first, end: last }), res, () => undefined);
}
