// Opens the built page's demo at 375, 768 and 1280 px wide in a real browser and fails when the new plugins banner or its
// drawer draws outside its box, clips its text, or makes the page scroll sideways.
//   node apps/bridge-ui/e2e/new-plugins-layout.mjs [dist dir]
// Needs `pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const dist = process.argv[2] ?? join(here, '../../../dist/apps/bridge-ui');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  try {
    const body = readFileSync(join(dist, decodeURIComponent(req.url.split('?')[0])));
    res.writeHead(200, { 'content-type': types[extname(req.url.split('?')[0])] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

/** Elements of `root` drawn outside its box, and elements whose text is cut off */
const problems = (root) => {
  const box = root.getBoundingClientRect();
  const outside = [...root.querySelectorAll('*')]
    .filter((x) => !x.closest('[role="separator"]'))
    .filter((x) => {
      const b = x.getBoundingClientRect();
      return b.width > 0 && b.height > 0 && (b.right > box.right + 1 || b.left < box.left - 1);
    })
    .map((x) => `<${x.tagName.toLowerCase()}> "${(x.textContent ?? '').trim().slice(0, 40)}" is drawn outside`);
  const clipped = [...root.querySelectorAll('*')]
    .filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX === 'visible')
    .map((x) => `<${x.tagName.toLowerCase()}> "${(x.textContent ?? '').trim().slice(0, 40)}" overflows its box`);
  return [...outside, ...clipped].slice(0, 4);
};

const failures = [];
const browser = await chromium.launch();
try {
  for (const width of [375, 768, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') failures.push(`${width}px: console error: ${m.text()}`); });
    page.on('pageerror', (e) => failures.push(`${width}px: page error: ${e.message}`));
    await page.goto(`${origin}/mcp_bridge.html?demo`);
    const banner = page.getByRole('status').filter({ hasText: 'built in' });
    try {
      await banner.waitFor({ timeout: 10_000 });
    } catch {
      failures.push(`${width}px: the demo shows no new plugins banner`);
      await ctx.close();
      continue;
    }
    const scrolls = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    for (const found of await banner.evaluate(problems)) failures.push(`${width}px banner: ${found}`);
    if (await scrolls()) failures.push(`${width}px: the page scrolls sideways with the banner`);
    const sparkOnFirstLine = await banner.evaluate((el) => {
      const star = el.querySelector('svg')?.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el.querySelector('b'));
      const line = range.getClientRects()[0];
      return !!star && !!line && star.bottom > line.top && star.top < line.bottom;
    });
    if (!sparkOnFirstLine) failures.push(`${width}px: the banner's star is not level with the first line of its text`);
    await page.getByRole('button', { name: 'See what’s new' }).click();
    const drawer = page.getByRole('complementary', { name: 'New plugins' });
    await drawer.waitFor({ timeout: 10_000 });
    await drawer.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    for (const found of await drawer.evaluate(problems)) failures.push(`${width}px drawer: ${found}`);
    const box = await drawer.boundingBox();
    if (box.x < -1 || box.x + box.width > width + 1) failures.push(`${width}px: the drawer is drawn outside the window`);
    if (await scrolls()) failures.push(`${width}px: the page scrolls sideways with the drawer open`);
    if (!(await page.getByRole('link', { name: /full list of supported plugins/ }).isVisible())) failures.push(`${width}px: the full list link is not visible`);
    if (!failures.some((f) => f.startsWith(`${width}px`))) console.log(`ok  ${width}px  banner and drawer`);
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
