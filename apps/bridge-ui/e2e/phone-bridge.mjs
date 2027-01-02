// Goes from the phone's Navigator to the whole bridge page and back in the built app, in a real browser, against a
// stand-in for the phone's server, and fails when a way is missing, a setting does not arrive or an ended pairing strands the phone.
//   node apps/bridge-ui/e2e/phone-bridge.mjs [there-and-back | control | elsewhere]    (all of them without one)
// Needs `pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../dist/apps/bridge-ui/mcp_bridge.html'));
const song = { project: 'Night Drive', changes: 'a:1', length: 32, rulerOffset: 0, firstBar: 1, moreItems: 0, meters: [[1, 4]], bars: Array.from({ length: 16 }, (_, i) => i * 2), tracks: [], regions: [{ id: 1, name: 'Verse', start: 0, end: 32 }], markers: [] };
const transport = { changes: 'a:1', projects: [{ id: 'a', name: 'Night Drive.rpp' }], playing: false, paused: false, recording: false, position: 0, repeat: false };

let paired;
let asked;
let readonly;
let busy;
let onComputer;
const status = () => ({
  v: 1, ts: Date.now(), startedAt: 1, reaperVersion: '7.40', project: '/songs/Night Drive, the long version with the second chorus v12.rpp', bridgeDir: '/x', commands: 0, errors: 0, deferMs: 1, recent: [], sessions: [],
  settings: { paused: false, readonly, openOnStart: true, dev: false }, control: { token: 't', canRestart: true, canUpdate: true, phoneRemote: { on: true, running: true, phones: 1 } },
});
const web = http.createServer((req, res) => {
  const page = () => res.writeHead(200, { 'content-type': 'text/html' }).end(html);
  const json = (code, body) => res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  const path = req.url.split('?')[0];
  if (path === '/phone' || path === '/mcp_bridge.html') return page();
  if (path === '/bridge') return paired ? page() : res.writeHead(302, { location: '/phone' }).end();
  if (!path.startsWith('/api/') && !path.startsWith('/_/')) return res.writeHead(404).end();
  if (!paired) return json(401, { error: { code: 'not_paired', message: 'Pair this phone first.' } });
  if (path === '/api/song') return json(200, song);
  if (path.startsWith('/api/')) return json(200, { transport, mix: { state: 'none' } });
  if (!onComputer && !req.headers['x-reaper-mcp-page']) return json(403, { error: { code: 'cross_site', message: 'Not from the bridge page.' } });
  if (busy) return json(503, { error: { code: 'rendering', message: 'REAPER is rendering the mix. Wait until it is done.' } });
  asked.push(path);
  if (path.includes('/cfg_readonly/')) readonly = path.endsWith('/1');
  res.writeHead(200, { 'content-type': 'text/plain' }).end(path.includes('GET/EXTSTATE/MCPBridge/status') ? `EXTSTATE\tMCPBridge\tstatus\t${JSON.stringify(status())}\n` : '');
});
await new Promise((r) => web.listen(0, '127.0.0.1', r));
// A host name, as on a real phone: over plain http a browser gives such a page less than one on 127.0.0.1
const origin = `http://phone.test:${web.address().port}`;

const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP phone.test 127.0.0.1'] });

async function open(path, width) {
  paired = true;
  readonly = false;
  busy = false;
  onComputer = path === '/mcp_bridge.html';
  asked = [];
  const ctx = await browser.newContext({ viewport: { width, height: 780 }, hasTouch: width < 720, isMobile: width < 720 });
  await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
  const page = await ctx.newPage();
  page.setDefaultTimeout(10_000);
  page.on('pageerror', (e) => failures.push(`${path}, ${width}: page error: ${e.message}`));
  await page.goto(origin + path);
  return page;
}
const at = (page) => new URL(page.url()).pathname;
const toBridge = (page) => page.getByRole('link', { name: 'MCP Bridge', exact: true });
const toNavigator = (page) => page.getByRole('link', { name: 'Navigator', exact: true });
const live = (page) => page.getByText('Live', { exact: true }).first().waitFor();

async function looksRight(page, link, what) {
  const box = await link.boundingBox();
  const width = page.viewportSize().width;
  check(box.width >= 44 && box.height >= 44, `${what}: ${box.width} x ${box.height} px to tap`);
  check(box.x >= 0 && box.x + box.width <= width, `${what}: leaves the screen`);
  check(await link.evaluate((a) => { const b = a.getBoundingClientRect(); return a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); }), `${what}: something covers it`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${what}: the page scrolls sideways`);
  await page.keyboard.press('Tab');
  await link.focus();
  check(await link.evaluate((a) => { const s = getComputedStyle(a); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0; }), `${what}: no focus ring`);
}

async function thereAndBack() {
  for (const width of [320, 412, 1280]) {
    const page = await open('/phone', width);
    await looksRight(page, toBridge(page), `${width}, the logo`);
    await toBridge(page).click();
    await live(page);
    check(at(page) === '/bridge' && page.context().pages().length === 1, `${width}: the logo opens ${page.url()} in tab ${page.context().pages().length}`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/bridge-${width}.png` });
    await looksRight(page, toNavigator(page), `${width}, the way back`);
    await page.goBack();
    await toBridge(page).click();
    if (width < 720) {
      await page.getByRole('button', { name: /command/i }).last().click();
      await page.getByRole('option', { name: /Go to the Navigator/ }).click();
    } else await toNavigator(page).click();
    await page.getByRole('group', { name: 'Playback' }).waitFor();
    check(at(page) === '/phone', `${width}: the Navigator button opens ${page.url()}`);
    await page.context().close();
  }
}

async function control() {
  const page = await open('/bridge?settings=true', 412);
  await live(page);
  const toggle = page.getByRole('complementary', { name: 'Settings' }).getByRole('switch', { name: /Read-only mode/ });
  check(!(await toggle.isChecked()), 'read-only mode is on before it is pressed');
  await page.getByText('Read-only mode', { exact: true }).click();
  await page.waitForTimeout(1500);
  check(asked.some((p) => p === '/_/SET/EXTSTATEPERSIST/MCPBridge/cfg_readonly/1') && await toggle.isChecked(), 'read-only mode did not reach the bridge');
  // Lost while REAPER is busy: the switch must not claim it, and the page says why it waits
  await page.route((url) => url.pathname.includes('/cfg_readonly/0'), (route) => route.fulfill({ status: 503, json: { error: { message: 'busy' } } }));
  await page.getByText('Read-only mode', { exact: true }).click();
  await page.waitForTimeout(1500);
  check(readonly && await toggle.isChecked(), 'a press that was lost still shows');
  busy = true;
  await page.getByText('REAPER is rendering the mix.').waitFor();
  check(await page.getByText('mcp_bridge.lua').count() === 0, 'a busy REAPER is taken for a stopped bridge');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/bridge-busy.png` });
  busy = false;
  await live(page);
  paired = false;
  await page.getByRole('button', { name: 'Pair' }).waitFor();
  check(at(page) === '/phone', `an ended pairing leaves the phone at ${page.url()}`);
  await page.context().close();
}

async function elsewhere() {
  const computer = await open('/mcp_bridge.html', 1280);
  await live(computer);
  check(await toNavigator(computer).count() === 0, 'the computer’s own page has a Navigator button');
  check(await computer.getByRole('button', { name: 'Pair' }).count() === 0, 'the computer’s own page asks for a code');
  await computer.context().close();
  const phone = await open('/phone', 412);
  paired = false;
  await phone.reload();
  await phone.getByRole('button', { name: 'Pair' }).waitFor();
  check(await toBridge(phone).count() === 0, 'the logo leads to the bridge before the phone is paired');
  check(/\/docs$/.test(await phone.getByRole('link', { name: 'reaper-mcp website' }).getAttribute('href')), 'the logo does not open the website before the phone is paired');
  await phone.context().close();
}

const parts = { 'there-and-back': thereAndBack, control, elsewhere };
const only = process.argv[2];
try {
  for (const [name, run] of Object.entries(parts)) if (!only || name === only) await run();
} catch (e) {
  failures.push(e.message);
} finally {
  await browser.close();
  web.close();
}
if (only && !parts[only]) failures.push(`no check named ${only}`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`phone bridge: ${only ?? Object.keys(parts).join(', ')} ok`);
