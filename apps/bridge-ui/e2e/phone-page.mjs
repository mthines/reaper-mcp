// Opens the phone's page in the built app, in a real browser, against a stand-in for the phone's server, and fails when
// the logo, the project's name and the listening button, the position and its buttons or the loop controls leave their one row, a long press does not name a button, the tags do not follow the song, or the keyboard cannot reach what is drawn.
//   node apps/bridge-ui/e2e/phone-page.mjs [logo | listen | readout | loop-row | strip | keyboard]    (all of them without one)
// Needs `pnpm nx build bridge-ui` first and a Chromium (`pnpm --filter @mthines/reaper-bridge-ui exec playwright install chromium`).
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../../dist/apps/bridge-ui/mcp_bridge.html'));
const WIDTHS = [320, 375, 768, 1280];

/** 2 s a bar; `regions` of 16 s, each with two markers inside */
const song = (regions) => ({
  project: 'Night Drive', changes: 'a:1', length: regions * 16, rulerOffset: 0, firstBar: 1, moreItems: 0, meters: [[1, 4]],
  bars: Array.from({ length: regions * 8 }, (_, i) => i * 2),
  tracks: [{ index: 0, name: 'Drums', items: [{ start: 0, length: regions * 16 }] }],
  regions: Array.from({ length: regions }, (_, i) => ({ id: i + 1, name: i === 1 ? 'Chorus with the whole band, the extra guitars and the choir' : `Part ${i + 1}`, start: i * 16, end: i * 16 + 16 })),
  markers: Array.from({ length: regions * 2 }, (_, i) => ({ id: i + 1, name: i % 2 ? '' : 'the snare is far too loud here, bring it down', start: i * 8 + 4 })),
});
const LONG = song(20);
const SHORT = song(2);

let server;
const reset = (s) => { server = { song: s, transport: { changes: 'a:1', projects: [{ id: 'a', name: 'Night Drive.rpp' }], playing: false, paused: false, recording: false, position: 20, repeat: false } }; };
const web = http.createServer(async (req, res) => {
  const json = (body) => res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  if (req.url === '/phone') return res.writeHead(200, { 'content-type': 'text/html' }).end(html);
  if (req.url === '/api/song') return json(server.song);
  if (req.url === '/api/transport') {
    let body = '';
    for await (const part of req) body += part;
    const c = JSON.parse(body);
    if (c.action === 'seek') server.transport.position = c.position;
    if (c.action === 'repeat') server.transport.repeat = c.on;
    if (c.action === 'loop') Object.assign(server.transport, { loopStart: c.start, loopEnd: c.end });
  }
  if (req.url.startsWith('/api/')) return json({ transport: server.transport, mix: { state: 'none' } });
  res.writeHead(404).end();
});
await new Promise((r) => web.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${web.address().port}`;

const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); };
const browser = await chromium.launch();

async function open(width, s, options = {}) {
  reset(s);
  const ctx = await browser.newContext({ viewport: { width, height: 700 }, ...options });
  await ctx.route((url) => url.origin !== origin, (route) => route.fulfill({ status: 204 }));
  await ctx.addInitScript(() => localStorage.setItem('reaper-navigator-mode', 'live'));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => failures.push(`${width}: page error: ${e.message}`));
  await page.goto(`${origin}/phone`);
  await page.getByRole('list', { name: 'Sections and markers' }).waitFor();
  return page;
}
const noSidewaysScroll = async (page, at) => check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: the page scrolls sideways`);

const LONG_NAME = 'Night Drive, the long version with the second chorus and the new bridge v12.rpp';

async function listen() {
  for (const width of WIDTHS) {
    for (const [projects, name] of [[1, 'Ö'], [1, LONG_NAME], [2, LONG_NAME]]) {
      const at = `${width}, ${projects} open, ${name.length} letters`;
      const page = await open(width, { ...SHORT, project: name }, { hasTouch: true, isMobile: width < 768 });
      server.transport.projects = [{ id: 'a', name }, { id: 'b', name: 'Slow Song.rpp' }].slice(0, projects);
      if (projects > 1) await page.getByRole('combobox', { name: 'Project' }).waitFor();
      const list = page.getByRole('combobox', { name: 'Listen' });
      const look = async () => ({
        logo: await page.getByRole('link', { name: 'reaper-mcp website' }).boundingBox(),
        title: await (projects > 1 ? page.getByRole('combobox', { name: 'Project' }) : page.getByRole('heading', { level: 1 })).boundingBox(),
        button: await list.boundingBox(),
      });
      const { logo: link, title, button } = await look();
      const middle = (b) => b.y + b.height / 2;
      check(button.width >= 44 && button.height >= 44, `${at}: the listening button is ${button.width} x ${button.height} px to tap`);
      check(link.x + link.width <= title.x && title.x + title.width <= button.x, `${at}: not in the order logo, project, listening button`);
      check([link, title].every((b) => Math.abs(middle(b) - middle(button)) < 2), `${at}: the logo, the project and the listening button are not in one row`);
      const right = await page.getByRole('main').evaluate((m) => m.getBoundingClientRect().right);
      check(Math.abs(button.x + button.width - right) < 2, `${at}: the listening button does not end at the page's right margin`);
      const section = await page.getByRole('button', { name: /^Copy the name/ }).boundingBox();
      const gap = section.y - button.y - button.height;
      check(gap >= 0 && gap < 20, `${at}: the song's section is ${gap} px under the row`);
      await noSidewaysScroll(page, at);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/listen-${width}-${projects}-${name.length}-mac.png` });
      await list.selectOption({ label: 'On this phone' });
      await page.getByRole('button', { name: 'Prepare mix' }).waitFor();
      check(JSON.stringify((await look()).button) === JSON.stringify(button), `${at}: choosing the phone moves the button`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/listen-${width}-${projects}-${name.length}-phone.png` });
      await page.context().close();
    }
  }
}

async function logo() {
  for (const width of WIDTHS) {
    for (const projects of [1, 2]) {
      const at = `${width}, ${projects} open`;
      const page = await open(width, { ...SHORT, project: LONG_NAME }, { hasTouch: true, isMobile: width < 768 });
      server.transport.projects = [{ id: 'a', name: LONG_NAME }, { id: 'b', name: 'Slow Song.rpp' }].slice(0, projects);
      if (projects > 1) await page.getByRole('combobox', { name: 'Project' }).waitFor();
      const link = await page.getByRole('link', { name: 'reaper-mcp website' }).boundingBox();
      const title = await (projects > 1 ? page.getByRole('combobox', { name: 'Project' }) : page.getByRole('heading', { level: 1 })).boundingBox();
      check(link.width >= 44 && link.height >= 44, `${at}: the logo is ${link.width} x ${link.height} px to tap`);
      check(link.x + link.width <= title.x, `${at}: the logo is not left of the project`);
      check(Math.abs(link.y + link.height / 2 - title.y - title.height / 2) < 2, `${at}: the logo and the project are not in one row`);
      check(title.x + title.width <= width - 16, `${at}: the project leaves the page's margins`);
      await noSidewaysScroll(page, at);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/logo-${width}-${projects}.png` });
      await page.context().close();
    }
  }
}

async function readout() {
  for (const width of WIDTHS) {
    const page = await open(width, LONG, { hasTouch: true, isMobile: width < 768 });
    server.transport.position = 310; // bar 156.1, 5:10.0
    await page.getByText('5:10.0').waitFor();
    const box = (name) => page.getByRole('button', { name, exact: true }).boundingBox();
    const [copy, add] = [await box('Copy position'), await box('Add marker')];
    check(copy.y === add.y && copy.x + copy.width <= add.x, `${width}: Copy position and Add marker are not side by side`);
    for (const b of [copy, add]) check(b.width >= 44 && b.height >= 44, `${width}: a button is ${b.width} x ${b.height} px`);
    const words = await page.getByRole('group', { name: 'Position' }).locator('> span').evaluateAll((spans) => spans.map((el) => el.getBoundingClientRect().bottom));
    check(Math.abs(words[0] - words[1]) < 8, `${width}: the bar and the time are on two rows`);
    const play = await page.getByRole('group', { name: 'Playback' }).getByRole('button').evaluateAll((buttons) => buttons.map((b) => { const r = b.getBoundingClientRect(); return { left: r.left, right: r.right, round: Math.abs(r.width - r.height) < 1 }; }));
    check(play.every((b) => b.round && b.left >= 16 && b.right <= width - 16), `${width}: the playback buttons are squeezed or leave the page's margins`);

    const touch = await page.context().newCDPSession(page);
    const press = async (ms) => {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: add.x + 22, y: add.y + 22 }] });
      await page.waitForTimeout(ms);
      const tip = await page.locator('[role=tooltip]').evaluateAll((tips, screen) => tips.map((t) => { const r = t.getBoundingClientRect(); return { text: t.textContent, inside: r.left >= 4 && r.right <= screen - 4 && r.top >= 0 }; }), width);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(100);
      return tip;
    };
    const field = page.getByLabel(/^Marker at/);
    const tip = await press(900);
    check(tip.length === 1 && tip[0].text === 'Add marker' && tip[0].inside, `${width}: a long press shows ${JSON.stringify(tip)}`);
    check(await field.count() === 0, `${width}: a long press also pressed the button`);
    await noSidewaysScroll(page, width);
    await press(50);
    check(await field.count() === 1, `${width}: a tap after a long press does nothing`);
    await page.context().close();
  }
}

async function loopRow() {
  for (const width of WIDTHS) {
    const page = await open(width, SHORT);
    const measure = (group) => page.getByRole('group', { name: group, exact: true }).getByRole('button').evaluateAll((buttons) => buttons.map((b) => {
      const box = b.getBoundingClientRect();
      const text = [...b.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
      const words = document.createRange();
      if (text) words.selectNodeContents(text);
      const w = words.getBoundingClientRect();
      return { name: b.ariaLabel, x: box.x, y: box.y + scrollY, thumb: box.width >= 44 && box.height >= 44, icon: !!b.querySelector('svg'), word: text?.data ?? '', whole: !text || (w.width > 0 && w.left >= box.left && w.right <= box.right && w.bottom <= box.bottom) };
    }));
    const row = (buttons, names, words, at) => {
      check(buttons.map((b) => b.name).join() === names && buttons.map((b) => b.word).join() === words, `${at}: controls are ${buttons.map((b) => `${b.name} (${b.word})`)}`);
      check(new Set(buttons.map((b) => b.y)).size === 1, `${at}: the controls are on several rows`);
      for (const b of buttons) check(b.icon && b.whole && b.thumb, `${at}: ${b.name} has no icon, is under 44 px, or its word is cut off`);
    };
    const MAIN = ['Repeat,Loop section,Loop options', ',,'];
    const OPTIONS = ['Loop from here,Loop to here,Clear loop', 'From here,To here,Clear'];
    const opener = page.getByRole('button', { name: 'Loop options' });
    // A screen that ends right under the button that opens the options
    await page.setViewportSize({ width, height: await opener.evaluate((b) => Math.ceil(b.getBoundingClientRect().bottom + scrollY)) });
    const before = await measure('Loop');
    row(before, ...MAIN, `${width}, no loop`);
    check((await measure('Loop options')).length === 0, `${width}: the options show before they are asked for`);
    await opener.click();
    row(await measure('Loop options'), ...OPTIONS, `${width}, options, no loop`);
    check(await page.getByRole('group', { name: 'Loop options', exact: true }).evaluate((g) => { const b = g.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }), `${width}: the options open below the screen`);
    await page.getByRole('button', { name: 'Loop section' }).click();
    await page.getByText(/^Looping bar/).waitFor();
    const after = await measure('Loop');
    row(after, ...MAIN, `${width}, a loop`);
    row(await measure('Loop options'), ...OPTIONS, `${width}, options, a loop`);
    check(JSON.stringify(before.map(({ x, y }) => [x, y])) === JSON.stringify(after.map(({ x, y }) => [x, y])), `${width}: setting a loop moves the controls`);
    await noSidewaysScroll(page, width);
    await page.context().close();
  }
}

async function strip() {
  for (const width of WIDTHS) {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const at = `${width}, motion ${reducedMotion}`;
      const page = await open(width, LONG, { reducedMotion });
      const list = page.getByRole('list', { name: 'Sections and markers' });
      const look = () => list.evaluate((ul) => {
        const box = ul.getBoundingClientRect();
        const tag = ul.querySelector('[aria-current]');
        const t = tag?.getBoundingClientRect();
        return {
          tags: ul.children.length, rows: new Set([...ul.children].map((li) => li.getBoundingClientRect().y)).size,
          scrolls: ul.scrollWidth > ul.clientWidth, left: ul.scrollLeft, behavior: getComputedStyle(ul).scrollBehavior, pageY: scrollY,
          gap: box.top - document.querySelector('[role=slider]').getBoundingClientRect().bottom,
          current: tag?.textContent, shows: !!t && t.left >= 0 && t.left < box.right - 40,
        };
      });
      /** The song moves on in REAPER; the page hears of it with its next question */
      const moveTo = async (part) => {
        server.transport.position = (part - 1) * 16 + 1;
        await list.locator('[aria-current]', { hasText: `Part ${part}bar` }).waitFor();
      };
      await page.evaluate(() => scrollTo(0, 40));
      const first = await look();
      check(first.tags === 60 && first.rows === 1 && first.scrolls, `${at}: ${first.tags} tags on ${first.rows} rows, scrolls: ${first.scrolls}`);
      check(first.gap >= 0 && first.gap < 24, `${at}: the strip is ${first.gap} px under the map`);
      check(first.behavior === (reducedMotion === 'reduce' ? 'auto' : 'smooth'), `${at}: scrolls ${first.behavior}`);
      await noSidewaysScroll(page, at);

      await moveTo(12);
      await page.waitForTimeout(reducedMotion === 'reduce' ? 50 : 1500);
      const followed = await look();
      check(followed.shows && followed.left > first.left, `${at}: the tag of ${followed.current} is out of view`);
      check(followed.pageY === first.pageY, `${at}: following the song moved the page`);

      await list.hover();
      await page.mouse.wheel(-300, 0);
      await page.waitForTimeout(600);
      const held = await look();
      check(held.left < followed.left, `${at}: the strip did not scroll by hand`);
      await moveTo(15);
      await page.waitForTimeout(600);
      check((await look()).left === held.left, `${at}: the strip moved away while the person was scrolling it`);
      if (reducedMotion === 'reduce') {
        await page.waitForTimeout(4500);
        check((await look()).shows, `${at}: the strip did not catch up with the song once the person let go`);

        await list.getByRole('button').nth(20).focus();
        await page.keyboard.press('Shift+Tab');
        const onTag = () => page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return !!document.activeElement.closest('ul') && r.right > 0 && r.left < innerWidth; });
        check(await onTag(), `${at}: the keyboard is not on a tag in view`);
        await moveTo(4);
        await page.waitForTimeout(600);
        check(await onTag(), `${at}: following the song took the tag with the keyboard's focus out of view`);
        await page.getByRole('button', { name: 'Zoom in' }).focus();
        await page.waitForTimeout(4500);
        check((await look()).shows, `${at}: the strip did not catch up with the song once the keyboard left it`);
      }
      await page.context().close();
    }
  }
}

async function keyboard() {
  for (const width of [320, 1280]) {
    const page = await open(width, SHORT);
    // Set in REAPER: a click here would be where Tab goes on from
    Object.assign(server.transport, { loopStart: 16, loopEnd: 32, repeat: true });
    await page.getByText(/^Looping bar/).waitFor();
    const seen = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const el = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        // The listening button's list is invisible over its icon, so the ring is around both
        const ring = getComputedStyle(getComputedStyle(a).opacity === '0' ? a.parentElement : a);
        const box = a.getBoundingClientRect();
        const own = [...a.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.data).join('');
        return {
          name: a.getAttribute('aria-label') ?? a.labels?.[0]?.innerText ?? a.innerText, word: own, tag: a.tagName,
          ring: ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0, top: box.top + scrollY, bottom: box.bottom + scrollY, height: box.height,
        };
      });
      if (!el) break;
      seen.push(el);
      if (el.name === 'Loop options') await page.keyboard.press('Enter');
    }
    const names = seen.map((e) => e.name.replace(/\s+/g, ' ').trim());
    const wanted = [/^reaper-mcp website$/, /^Listen$/, /^Copy the name /, /^Copy position$/, /^Add marker$/, /^Position in the song/, /^Part 1 bar 1\.1/, /^the snare/, /^Chorus with/, /^Zoom in/, /^Play$/, /^Repeat$/, /^Loop section$/, /^Loop options$/, /^Loop from here$/, /^Loop to here$/, /^Clear loop$/, /^Docs$/, /^Ask on Discord$/, /^Report an issue$/, /^GitHub$/];
    const order = wanted.map((w) => names.findIndex((n) => w.test(n)));
    check(order.every((n, i) => n >= 0 && (i === 0 || n > order[i - 1])), `${width}: Tab goes ${names.join(' → ')}`);
    seen.forEach((e, i) => {
      check(e.ring, `${width}: ${names[i]} shows no focus ring`);
      check(names[i] !== '' && names[i].toLowerCase().includes(e.word.trim().toLowerCase()), `${width}: ${names[i]} does not hold its word ${e.word}`);
      check(e.tag === 'A' || e.height >= 44, `${width}: ${names[i]} is ${e.height} px high`);
      check(i === 0 || e.bottom > seen[i - 1].top, `${width}: ${names[i]} is drawn above ${names[i - 1]} but comes after it`);
    });
    await page.context().close();
  }
}

const parts = { logo, listen, readout, 'loop-row': loopRow, strip, keyboard };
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
console.log(`phone page: ${only ?? Object.keys(parts).join(', ')} ok`);
