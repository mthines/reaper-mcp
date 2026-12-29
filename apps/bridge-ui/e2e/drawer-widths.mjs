// Opens every command in a status feed recorded from the real bridge in the built page, in a real browser, at the
// narrowest, default and widest drawer, and fails when a view draws outside its drawer or the page logs an error.
// Then opens the Calls list in wide windows: a call's duration has to stay near its command and clear of the drawer.
// Then opens narrow windows with long values in the stat tiles: no label or value may be cut off or sit under the toggle.
//   node apps/bridge-ui/e2e/drawer-widths.mjs [dist dir] [status.json]
// Needs `pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const dist = process.argv[2] ?? join(here, '../../../dist/apps/bridge-ui');
const status = JSON.parse(readFileSync(process.argv[3] ?? join(here, 'fixtures/status.json'), 'utf8'));

// The page shows a time range ending now: move the recording's clock to the present
const shift = Date.now() - Math.max(...status.recent.map((e) => e.t));
const TIME_KEYS = new Set(['t', 'ts', 'startedAt', 'first', 'last']);
const moved = JSON.stringify(status, (k, v) => (TIME_KEYS.has(k) && typeof v === 'number' ? v + shift : v));
let feed = moved;

const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// REAPER's web API: one reply line per GET/EXTSTATE in the ;-separated request
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url.startsWith('/_/')) {
    const lines = url.slice(3).split(';').filter((c) => c.startsWith('GET/EXTSTATE/')).map((c) => {
      const [, , section, key] = c.split('/');
      return `EXTSTATE\t${section}\t${key}\t${key === 'status' ? feed : ''}`;
    });
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end(lines.join('\n') + '\n');
    return;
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
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Drawer width is stored as a share of the window and clamped to 320 px … 70%
const WIDTHS = [['narrowest', 0.01], ['default', null], ['widest', 0.7]];
const failures = [];
const browser = await chromium.launch();
try {
  for (const [label, share] of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    // The page's own outside calls (GitHub's release check, LoreKit, usage statistics) get an empty answer: a rate
    // limited GitHub API would otherwise log a 403 as a console error and fail the run
    await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
    if (share !== null) await ctx.addInitScript((s) => localStorage.setItem('mcp_bridge.drawer_width', String(s)), share);
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') failures.push(`${label}: console error: ${m.text()}`); });
    page.on('pageerror', (e) => failures.push(`${label}: page error: ${e.message}`));
    for (const e of status.recent) {
      await page.goto(`${origin}/mcp_bridge.html?view=calls&range=7d&entry=${e.n}`);
      const drawer = page.locator(`aside[aria-label="Details for ${e.c}"]`);
      try {
        await drawer.waitFor({ timeout: 10_000 });
      } catch {
        failures.push(`${label}: ${e.c}: the drawer did not open`);
        continue;
      }
      const outside = await drawer.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.querySelectorAll('*')]
          .filter((x) => !x.closest('[role="separator"]'))
          .filter((x) => {
            const b = x.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && (b.right > box.right + 1 || b.left < box.left - 1);
          })
          .slice(0, 3)
          .map((x) => `<${x.tagName.toLowerCase()}> "${(x.textContent ?? '').trim().slice(0, 40)}"`);
      });
      const width = Math.round((await drawer.boundingBox()).width);
      if (outside.length) failures.push(`${label} (${width}px): ${e.c}: drawn outside the drawer: ${outside.join(', ')}`);
      else console.log(`ok  ${label.padEnd(9)} ${String(width).padStart(4)}px  ${e.c}`);
    }
    await ctx.close();
  }

  for (const window of [1600, 1920, 2560]) {
    const ctx = await browser.newContext({ viewport: { width: window, height: 1000 } });
    await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
    const page = await ctx.newPage();
    await page.goto(`${origin}/mcp_bridge.html?view=calls&range=7d&entry=${status.recent[0].n}`);
    const drawer = page.locator('aside[aria-label^="Details for"]');
    await drawer.waitFor({ timeout: 10_000 });
    const drawerLeft = (await drawer.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => el.getBoundingClientRect().left)));
    const rows = await page.locator('[role="log"] button[aria-pressed]').evaluateAll((buttons) =>
      buttons.map((b) => {
        // Where each piece of text in the row is drawn
        const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        const texts = [];
        while (walk.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(walk.currentNode);
          const { left, right } = range.getBoundingClientRect();
          texts.push({ text: walk.currentNode.data, left, right });
        }
        return { command: texts.find((x) => /^[a-z]+_[a-z_]+$|^(play|stop|record)$/.test(x.text)), duration: texts.find((x) => /^[\d.,]+\s?(ms|s)$/.test(x.text)) };
      }),
    );
    const read = rows.filter((r) => r.command && r.duration);
    if (read.length === 0) failures.push(`${window}px window: no call with a command and a duration was found`);
    for (const { command, duration } of read) {
      const gap = Math.round(duration.left - command.left);
      if (gap > 500) failures.push(`${window}px window: ${command.text}: its duration is drawn ${gap}px away`);
      if (duration.right > drawerLeft) failures.push(`${window}px window: ${command.text}: the drawer covers its duration`);
    }
    console.log(`    ${window}px window: ${read.length} calls checked`);
    await ctx.close();
  }

  const long = JSON.parse(moved);
  feed = JSON.stringify({
    ...long, commands: 123_456, errors: 12_345, deferMs: 99.9, startedAt: Date.now() - (99 * 24 + 23) * 3_600_000,
    recent: long.recent.map((e) => ({ ...e, ms: 1_234 })),
  });
  // Both sides of the stats' breakpoints (520 and 720 px)
  for (const window of [320, 375, 430, 520, 521, 720, 721]) {
    const ctx = await browser.newContext({ viewport: { width: window, height: 800 } });
    await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
    const page = await ctx.newPage();
    await page.goto(`${origin}/mcp_bridge.html`);
    const stats = page.locator('section').filter({ has: page.getByText('Uptime', { exact: true }) });
    await stats.getByText('123,456').waitFor({ timeout: 10_000 });
    const folded = await stats.evaluate((el) => {
      const toggle = el.querySelector('button').getBoundingClientRect();
      const texts = [...el.querySelectorAll('span')].filter((x) => x.getClientRects().length > 0);
      const under = (x) => {
        const range = document.createRange();
        range.selectNodeContents(x);
        const b = range.getBoundingClientRect();
        return b.left < toggle.right && b.right > toggle.left && b.top < toggle.bottom && b.bottom > toggle.top;
      };
      return {
        shown: texts.map((x) => x.textContent),
        cut: texts.filter((x) => x.scrollWidth > x.clientWidth).map((x) => x.textContent),
        covered: toggle.width > 0 ? texts.filter(under).map((x) => x.textContent) : [],
      };
    });
    for (const text of ['99d 23h', '123,456', '12,345', '1234 ms', '99.9 ms']) if (!folded.shown.includes(text)) failures.push(`${window}px window: the stat tiles do not show ${text}`);
    if (folded.cut.length) failures.push(`${window}px window: stat tiles cut off: ${folded.cut.join(', ')}`);
    if (folded.covered.length) failures.push(`${window}px window: the stats toggle covers: ${folded.covered.join(', ')}`);
    console.log(`    ${window}px window: ${folded.shown.length} stat texts checked`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
