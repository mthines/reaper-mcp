// Opens every side panel of the built page's ?demo in a real browser, and fails when one does not fill a phone's
// screen, has controls too small for a thumb, scrolls the page behind it, or cannot be closed by touch or keyboard.
//   node apps/bridge-ui/e2e/side-panels.mjs [size | thumbs | scroll | close | keys]    (all of them without one)
// Needs `pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../dist/apps/bridge-ui/mcp_bridge.html'));
const web = http.createServer((req, res) => (req.url.startsWith('/mcp_bridge.html') ? res.writeHead(200, { 'content-type': 'text/html' }).end(html) : res.writeHead(404).end()));
await new Promise((r) => web.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${web.address().port}`;

const PHONES = [320, 360, 412];
const SIDEWAYS = 915;
const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };
const browser = await chromium.launch();

const firstRow = async (page) => page.locator('button[class*=owMain]').first().click();
/** How each panel is opened, its width on a computer, and the name of its close button */
const PANELS = {
  Settings: { query: 'settings=true', px: 380, close: 'Close settings' },
  'What’s new': { query: 'changelog=true', px: 560, close: 'Close what’s new' },
  'New plugins': { query: 'newplugins=true', px: 400, close: 'Close' },
  Details: { query: 'view=calls', px: 400, open: firstRow, close: 'Close details', label: /^Details for/ },
  Plugin: { query: 'view=plugins', px: 400, open: firstRow, close: 'Close', label: /^Plugin / },
  Influence: { query: 'view=influences', px: 400, open: firstRow, close: 'Close', label: /^Influence / },
  // Developer mode only, and the demo turns that on from the command palette
  Developer: {
    query: 'developer=true', px: 640, close: 'Close developer tools',
    open: async (page) => {
      await page.keyboard.press('ControlOrMeta+k');
      await page.keyboard.type('Turn on developer mode');
      await page.keyboard.press('Enter');
    },
  },
};

async function open(name, width) {
  const phone = width <= SIDEWAYS;
  const ctx = await browser.newContext({ viewport: { width, height: width === SIDEWAYS ? 412 : phone ? 780 : 900 }, hasTouch: phone, isMobile: phone });
  await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
  await ctx.addInitScript(() => localStorage.setItem('mcp_bridge.flag_overrides', JSON.stringify({ 'influence-styles': 'on' })));
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => failures.push(`${name}, ${width}: page error: ${e.message}`));
  const { query, open: act, label = name } = PANELS[name];
  await page.goto(`${origin}/mcp_bridge.html?demo&${query}`);
  await page.locator('footer').waitFor({ state: 'attached' }); // hidden on a phone held sideways
  if (act) await act(page);
  const panel = page.getByRole('complementary', { name: label });
  await panel.waitFor({ timeout: 10_000 });
  await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  return { page, panel, close: panel.getByRole('button', { name: PANELS[name].close, exact: true }) };
}
async function each(widths, run, names = Object.keys(PANELS)) {
  for (const name of names) for (const width of widths) {
    const at = `${name}, ${width} px`;
    try {
      const it = await open(name, width);
      await run({ ...it, name, width, at });
      await it.page.context().close();
    } catch (e) {
      failures.push(`${at}: ${e.message.split('\n')[0]}`);
    }
  }
}
/** A finger on the middle of `box`, moved by `dy` and lifted after `ms` */
async function touch(page, box, { dy = 0, ms = 50, during }) {
  const cdp = await page.context().newCDPSession(page);
  const at = (y) => [{ x: box.x + box.width / 2, y }];
  const y = box.y + box.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(y) });
  for (let i = 1; i <= 10 && dy; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(y + (dy * i) / 10) });
  await page.waitForTimeout(ms);
  await during?.();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(150);
}

const size = () => each([...PHONES, 1280], async ({ page, panel, name, width, at }) => {
  const box = await panel.boundingBox();
  if (width === 1280) {
    check(Math.round(box.width) === PANELS[name].px && box.x + box.width === 1280, `${at}: is ${box.width} px wide at ${box.x}`);
    check(await panel.getByRole('separator', { name: 'Resize sidebar' }).count() === (name === 'Settings' ? 0 : 1), `${at}: resize handle`);
    return;
  }
  check(box.x === 0 && box.y === 0 && box.width === width && box.height === 780, `${at}: covers ${JSON.stringify(box)}`);
  // What is inside a code block or a Markdown table's box scrolls sideways there; the box itself has to fit
  const outside = await panel.evaluate((el, w) => [...el.querySelectorAll('*')].filter((x) => !x.closest('[role=separator]') && !x.parentElement.closest('pre, [class*=mdTable]')).filter((x) => {
    const b = x.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && (b.right > w + 1 || b.left < -1);
  }).slice(0, 3).map((x) => `<${x.tagName.toLowerCase()}> ${x.textContent.trim().slice(0, 40)}`), width);
  check(outside.length === 0, `${at}: drawn outside: ${outside.join(', ')}`);
  check(await page.evaluate(() => innerWidth) === width, `${at}: the page is wider than the screen`);
});

const thumbs = async () => {
  await each([...PHONES, SIDEWAYS], async ({ panel, close, at }) => {
    const small = await panel.evaluate((el) => {
      const head = el.querySelector('button[aria-label^="Close"]').closest('aside > div');
      const controls = [...head.querySelectorAll('button, a'), ...el.querySelectorAll('summary, .link-btn, .btn, [role=group] button, [role=radiogroup] button, [role=tablist] button')];
      return controls.map((x) => [x.ariaLabel ?? x.textContent.trim(), x.getBoundingClientRect().height]).filter(([, h]) => h > 0 && h < 44).map(([n, h]) => `${n} ${h}`);
    });
    check(small.length === 0, `${at}: under 44 px: ${small.join(', ')}`);
    check((await close.boundingBox()).width >= 44, `${at}: Close is too narrow`);
    const fields = await panel.evaluate((el) => [...el.querySelectorAll('input:not([type=checkbox], [type=radio]), select, textarea')].map((x) => parseFloat(getComputedStyle(x).fontSize)));
    check(fields.every((px) => px >= 16), `${at}: a field's text is ${Math.min(...fields)} px`);
  });
  await each([1280], async ({ close, at }) => check((await close.boundingBox()).height === 28, `${at}: Close is not 28 px`));
};

const scroll = async () => {
  let tall = false;
  await each([412], async ({ page, panel, close, at }) => {
    // The page behind has somewhere to go, whatever the demo holds
    await page.evaluate(() => { document.body.style.minHeight = '3000px'; scrollTo(0, 500); });
    const before = 500;
    const body = panel.locator('[class*=drawerBody]');
    const room = await body.evaluate((el) => { el.scrollTop = 0; return el.scrollHeight - el.clientHeight; });
    const box = await panel.boundingBox();
    await touch(page, box, { dy: -300 });
    await touch(page, box, { dy: -300 });
    await page.waitForTimeout(300);
    check(await page.evaluate(() => scrollY) === before, `${at}: dragging in the panel scrolled the page behind it`);
    tall ||= room > 20;
    check(room <= 20 || await body.evaluate((el) => el.scrollTop) > 0, `${at}: dragging does not scroll the panel, which has ${room} px more`);
    await close.click();
    await panel.waitFor({ state: 'detached' });
    check(await page.evaluate(() => scrollY) === before, `${at}: the page is somewhere else after closing`);
    await page.evaluate(() => scrollTo(0, 200));
    check(await page.evaluate(() => scrollY) === 200, `${at}: the page cannot be scrolled after closing`);
  });
  check(tall, 'scroll: no panel in the demo is taller than the screen');
};

const close = async () => {
  await each([412], async ({ page, panel, close: button, name, at }) => {
    let tip = [];
    const box = await button.boundingBox();
    await touch(page, box, { ms: 800, during: async () => {
      tip = await panel.locator('[role=tooltip]:visible').evaluateAll((tips) => tips.map((t) => { const r = t.getBoundingClientRect(); return { text: t.innerText, inside: r.left >= 0 && r.right <= 412 && r.top >= 0 }; }));
    } });
    check(tip.some((t) => t.text === PANELS[name].close && t.inside), `${at}: holding Close shows ${JSON.stringify(tip)}`);
    check(await panel.count() === 1, `${at}: holding Close closed the panel`);
    await touch(page, box, {});
    check(await panel.count() === 0, `${at}: a tap on Close left the panel open`);
  });
  await each([412], async ({ page, panel, at }) => {
    await page.goBack();
    await page.waitForTimeout(300);
    check(await panel.count() === 0, `${at}: Back left the panel open`);
  }, ['Details', 'Plugin', 'Influence']);
};

const keys = async () => {
  for (const width of [412, 1280]) await each([width], async ({ panel, at }) => {
    check(await panel.getByText('to move between commands').isVisible() === (width === 1280), `${at}: the keyboard hint`);
  }, ['Details']);
  await each([1280], async ({ page, panel, close: button, at }) => {
    let ring = false;
    await panel.evaluate((el) => { el.tabIndex = -1; el.focus(); });
    for (let i = 0; i < 12 && !ring; i++) {
      await page.keyboard.press('Tab');
      ring = await button.evaluate((b) => b === document.activeElement && getComputedStyle(b).outlineStyle !== 'none');
    }
    check(ring, `${at}: Tab does not reach Close with a visible ring`);
    check((await panel.locator('[role=tooltip]:visible').allInnerTexts()).some((t) => t.endsWith('(Esc)')), `${at}: Close does not name its key`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    check(await panel.count() === 0, `${at}: Escape left the panel open`);
  });
};

const parts = { size, thumbs, scroll, close, keys };
const only = process.argv[2];
try {
  for (const [name, run] of Object.entries(parts)) if (!only || name === only) await run();
} finally {
  await browser.close();
  web.close();
}
if (only && !parts[only]) failures.push(`no check named ${only}`);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`side panels: ${only ?? Object.keys(parts).join(', ')} ok`);
