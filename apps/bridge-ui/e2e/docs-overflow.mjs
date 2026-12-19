// Loads the built hosted site (BRIDGE_HOSTED=1) in a real browser at phone and desktop widths and fails when a page can be
// scrolled sideways: the docs front page, a guide and the not-found page at 375, 390, 768 and 1280 px, and the demo's
// footer at the two phone widths. With --baseline <url> it also fails when the docs pages' header, nav, main column,
// hero and footer sit anywhere else at 768 and 1280 px than they do on that site (the desktop layout did not move).
//   node apps/bridge-ui/e2e/docs-overflow.mjs [--only docs|demo] [--baseline https://reaper-mcp.vercel.app] [--shots <dir>]
// Needs `BRIDGE_HOSTED=1 pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '../../../dist/apps/bridge-ui');
const arg = (name) => process.argv[process.argv.indexOf(name) + 1];
const baseline = process.argv.includes('--baseline') ? arg('--baseline') : undefined;
const shots = process.argv.includes('--shots') ? arg('--shots') : undefined;
const only = process.argv.includes('--only') ? arg('--only') : undefined;
if (shots) mkdirSync(shots, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// A file in the build is served as it is; otherwise what vercel.json rewrites: / and /docs/<guide> to the docs page, /demo to the bridge page, any other /docs/… to the docs page (the not-found page)
const server = http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url !== '/' && existsSync(join(dist, url))) { /* a file */ }
  else if (url === '/' || url === '/docs') url = '/mcp_bridge_docs.html';
  else if (url === '/demo') url = '/mcp_bridge.html';
  else if (url.startsWith('/docs/')) {
    const guide = `/mcp_bridge_docs_${url.slice(6)}.html`;
    url = existsSync(join(dist, guide)) ? guide : '/mcp_bridge_docs.html';
  }
  try {
    const body = readFileSync(join(dist, url));
    res.writeHead(200, { 'content-type': types[extname(url)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const local = `http://127.0.0.1:${server.address().port}`;

const DOCS = [['front page', '/'], ['a guide', '/docs/install'], ['the not-found page', '/docs/no-such-guide']];
const PHONES = [375, 390];
const DESKTOPS = [768, 1280];
const BOXES = ['site-header', 'docs-nav', 'guide', 'site-footer', 'hero'];

const browser = await chromium.launch();
let failed = 0;
const fail = (message) => { failed += 1; console.error(`FAIL ${message}`); };

/** Opens `path` on `origin` at `width`: how far the document reaches past the window, and the boxes named in BOXES */
async function measure(origin, path, width, waitFor) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, isMobile: width < 720, hasTouch: width < 720, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.waitForSelector(waitFor);
  const result = await page.evaluate((ids) => {
    const root = document.documentElement;
    const boxes = {};
    for (const id of ids) {
      const el = document.querySelector(`[data-testid="${id}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      boxes[id] = [r.x, r.y, r.width, r.height].map((n) => Math.round(n));
    }
    window.scrollTo(100000, 0); // after the boxes are read: a page that scrolls sideways moves them
    return { over: root.scrollWidth - root.clientWidth, scrolledTo: window.scrollX, boxes };
  }, BOXES);
  return { page, context, ...result };
}

for (const [name, path] of only === 'demo' ? [] : DOCS) {
  for (const width of [...PHONES, ...DESKTOPS]) {
    const m = await measure(local, path, width, '[data-testid="site-footer"]');
    if (m.over > 0 || m.scrolledTo > 0) fail(`${name} at ${width} px reaches ${m.over} px past the window (scrolled sideways to ${m.scrolledTo})`);
    else console.log(`ok   ${name} at ${width} px: no sideways scroll`);
    if (shots) await m.page.screenshot({ path: join(shots, `${path === '/' ? 'front' : path.slice(6)}-${width}.png`), fullPage: true });
    if (baseline && width >= 720) {
      const b = await measure(baseline, path, width, '[data-testid="site-footer"]');
      for (const [id, box] of Object.entries(b.boxes)) {
        const now = m.boxes[id];
        if (!now || now.some((n, i) => Math.abs(n - box[i]) > 1)) fail(`${name} at ${width} px: ${id} is at ${JSON.stringify(now)}, ${baseline} has it at ${JSON.stringify(box)}`);
      }
      await b.context.close();
    }
    await m.context.close();
  }
}

// The demo is the bridge page: its footer (path, version, links) must wrap on a phone, and its links stay on screen
for (const width of only === 'docs' ? [] : PHONES) {
  const m = await measure(local, '/demo', width, 'footer');
  if (m.over > 0 || m.scrolledTo > 0) fail(`the demo at ${width} px reaches ${m.over} px past the window (scrolled sideways to ${m.scrolledTo})`);
  else console.log(`ok   the demo at ${width} px: no sideways scroll`);
  const links = await m.page.evaluate(() => [...document.querySelectorAll('footer a')].map((a) => ({ text: a.textContent, right: Math.round(a.getBoundingClientRect().right) })));
  const wide = links.filter((l) => l.right > width);
  if (links.length === 0 || wide.length > 0) fail(`the demo's footer at ${width} px has ${links.length} links, ${wide.length} past the window: ${JSON.stringify(wide)}`);
  if (shots) await m.page.screenshot({ path: join(shots, `demo-footer-${width}.png`), fullPage: true });
  await m.context.close();
}

await browser.close();
server.close();
if (failed > 0) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log('every page fits its window');
