// @vitest-environment jsdom
// The page against a stand-in for the phone's server: what a tap asks REAPER for, and what the phone plays itself.
import { createRoot, type Root } from 'react-dom/client';
import { expect, userEvent, waitFor as waitForIn, within } from 'storybook/test';
import { afterEach, beforeEach, describe, it, vi } from 'vitest';
import { SONG } from './fixtures.js';
import { Navigator } from './index.js';
import type { Command, Mix, Transport } from './remote.js';

type Refused = { status: number; code: string; message: string };

/** The server: answers as server.ts does, and records what was asked */
function fakeServer() {
  const s = {
    song: SONG,
    songHeld: undefined as Promise<void> | undefined,
    transport: { changes: 'a:7', playing: false, paused: false, recording: false, position: 0, repeat: false } as Transport,
    mix: { state: 'none' } as Mix,
    code: null as string | null,
    down: null as Refused | null,
    commands: [] as Command[],
    renders: 0,
    pairs: [] as string[],
  };
  const refuse = (r: Refused) => new Response(JSON.stringify({ error: { code: r.code, message: r.message } }), { status: r.status });
  const ok = (body: unknown) => new Response(JSON.stringify(body));
  const state = () => ok({ transport: s.mix.state === 'rendering' ? null : s.transport, mix: s.mix });
  vi.stubGlobal('fetch', vi.fn(async (path: string, init?: RequestInit) => {
    await new Promise((r) => setTimeout(r, 5));
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    if (path === '/api/pair') {
      s.pairs.push(body.code);
      if (body.code !== s.code) return refuse({ status: 403, code: 'wrong', message: 'That code is not right. Check it on the computer.' });
      s.code = null;
      return ok({ paired: true });
    }
    if (s.code) return refuse({ status: 401, code: 'not_paired', message: 'Pair this phone first.' });
    if (s.down) return refuse(s.down);
    if (path === '/api/song') {
      await s.songHeld;
      return ok(s.song);
    }
    if (path === '/api/state') return state();
    if (path === '/api/mix') {
      s.renders += 1;
      s.mix = { state: 'rendering' };
      return ok({ mix: s.mix });
    }
    const c = body as Command;
    s.commands.push(c);
    if (c.action === 'play') s.transport = { ...s.transport, playing: true };
    if (c.action === 'pause') s.transport = { ...s.transport, playing: false };
    if (c.action === 'seek') s.transport = { ...s.transport, position: c.position };
    if (c.action === 'repeat') s.transport = { ...s.transport, repeat: c.on };
    if (c.action === 'loop') s.transport = { ...s.transport, loopStart: c.start, loopEnd: c.end };
    return state();
  }));
  return s;
}

/** jsdom plays nothing: an audio element that knows its length and only moves when told */
const sound = { paused: true, at: 0, plays: 0 };
function fakeAudio() {
  Object.assign(sound, { paused: true, at: 0, plays: 0 });
  const el = HTMLMediaElement.prototype;
  vi.spyOn(el, 'paused', 'get').mockImplementation(() => sound.paused);
  vi.spyOn(el, 'readyState', 'get').mockReturnValue(4);
  vi.spyOn(el, 'currentTime', 'get').mockImplementation(() => sound.at);
  vi.spyOn(el, 'currentTime', 'set').mockImplementation((v) => void (sound.at = v));
  vi.spyOn(el, 'play').mockImplementation(async function (this: HTMLMediaElement) {
    Object.assign(sound, { paused: false, plays: sound.plays + 1 });
    this.dispatchEvent(new Event('play'));
  });
  vi.spyOn(el, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    if (sound.paused) return;
    sound.paused = true;
    this.dispatchEvent(new Event('pause'));
  });
}

const READY: Mix = { state: 'ready', id: 'a1', changes: 'a:7', length: 80, bytes: 1000 };
// The other projects test alongside in CI: room for a busy machine
const TIMEOUT = { timeout: 30_000 };
const waitFor = <T,>(check: () => T) => waitForIn(check, { timeout: 10_000 });
const page = within(document.body);
const button = (name: string | RegExp) => page.getByRole('button', { name });
const readout = () => page.getByRole('group', { name: 'Position' }).textContent;
const appear = (name: string) => page.findByRole('button', { name }, { timeout: 10_000 });

let server: ReturnType<typeof fakeServer>;
let root: Root;
function open() {
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  root.render(<Navigator.Page />);
}
function close() {
  root.unmount();
  document.body.innerHTML = '';
}
beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', '/phone');
  server = fakeServer();
  fakeAudio();
});
afterEach(() => {
  close();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function openLive() {
  localStorage.setItem('reaper-navigator-mode', 'live');
  open();
  await appear('Play');
}

describe('main controls', TIMEOUT, () => {
  it('moves by sections, markers and bars, and reads out the section, bar and ruler time', async () => {
    await openLive();
    await userEvent.click(button(/^Chorus/));
    // Second 32: bar 17 from the song's start, on a ruler that starts at bar 5 and 1:00
    await waitFor(() => expect(server.commands).toEqual([{ action: 'seek', position: 32 }]));
    expect(readout()).toBe('Bar 21.11:32.0');
    expect(page.getAllByText('Chorus')[0]).toBeInTheDocument();
    await userEvent.click(button('Next marker'));
    await waitFor(() => expect(server.transport.position).toBe(40));
    await userEvent.click(button('Previous bar'));
    await waitFor(() => expect(server.transport.position).toBe(38));
    await userEvent.click(button('Previous marker'));
    await waitFor(() => expect(server.transport.position).toBe(32));
  });

  it('counts fast steps from where the last one went, and lands on the last', async () => {
    await openLive();
    button('Next bar').click();
    await waitFor(() => expect(readout()).toContain('6.1'));
    button('Next bar').click();
    await waitFor(() => expect(readout()).toContain('7.1'));
    button('Next bar').click();
    await waitFor(() => expect(server.transport.position).toBe(6));
  });

  it('plays, pauses, repeats and loops a section', async () => {
    await openLive();
    await userEvent.click(button('Play'));
    await userEvent.click(await appear('Pause'));
    await appear('Play');
    await userEvent.click(button(/^Verse/));
    await userEvent.click(button('Loop section'));
    await waitFor(() => expect(server.transport).toMatchObject({ loopStart: 16, loopEnd: 32, repeat: true }));
    await waitFor(() => expect(button('Repeat')).toHaveAttribute('aria-pressed', 'true'));
    expect(page.getByText(/Looping bar 13\.1 to 21\.1 \(1:16\.0 to 1:32\.0\)/)).toBeInTheDocument();
    await userEvent.click(button('Repeat'));
    await waitFor(() => expect(server.transport.repeat).toBe(false));
  });

  it('works from the keyboard alone', async () => {
    await openLive();
    const map = page.getByRole('slider', { name: 'Position in the song' });
    map.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(server.transport.position).toBe(2));
    await userEvent.keyboard('{PageUp}');
    await waitFor(() => expect(server.transport.position).toBe(16));
    expect(map).toHaveAttribute('aria-valuetext', 'Verse, bar 13.1 (1:16.0)');
    button('Play').focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(server.transport.playing).toBe(true));
  });

  it('moves where the song map is tapped, once the finger lifts', async () => {
    await openLive();
    const map = page.getByRole('slider');
    Object.assign(map, { setPointerCapture: () => undefined, getBoundingClientRect: () => ({ left: 100, width: 400 }) });
    const point = (type: string, clientX: number) => map.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX }));
    point('pointerdown', 150);
    await waitFor(() => expect(map).toHaveAttribute('aria-valuenow', '10'));
    point('pointermove', 300);
    await waitFor(() => expect(map).toHaveAttribute('aria-valuenow', '40'));
    expect(server.commands).toEqual([]);
    point('pointerup', 300);
    await waitFor(() => expect(server.commands).toEqual([{ action: 'seek', position: 40 }]));
  });

  it('adds a named marker at the playhead', async () => {
    await openLive();
    await userEvent.click(button(/^Verse/));
    await userEvent.type(page.getByLabelText('Marker at the playhead'), 'too loud');
    await userEvent.click(button('Add marker'));
    await waitFor(() => expect(server.commands.at(-1)).toEqual({ action: 'marker', position: 16, name: 'too loud' }));
    await waitFor(() => expect(page.getByLabelText('Marker at the playhead')).toHaveValue(''));
  });
});

describe('listening modes', TIMEOUT, () => {
  it('on this phone plays the mix from the chosen spot and never starts REAPER', async () => {
    server.mix = READY;
    open();
    await userEvent.click(await appear('Play'));
    expect(sound.plays).toBe(1);
    expect(document.querySelector('audio')).toHaveAttribute('src', '/api/mix/a1');
    await userEvent.click(button(/^Chorus/));
    expect(sound.at).toBe(32);
    await userEvent.click(button('Pause'));
    expect(sound.paused).toBe(true);
    expect(server.commands).toEqual([]);
  });

  it('on this phone goes back to the loop’s start at its end, but not when it began after the loop', async () => {
    server.mix = READY;
    server.transport = { ...server.transport, repeat: true, loopStart: 16, loopEnd: 32 };
    open();
    await userEvent.click(await appear('Play'));
    sound.at = 31;
    await waitFor(() => expect(readout()).toContain('1:31.0'));
    sound.at = 32.05;
    await waitFor(() => expect(sound.at).toBe(16));
    await userEvent.click(button(/^Chorus/));
    sound.at = 33;
    await waitFor(() => expect(readout()).toContain('1:33.0'));
    expect(sound.at).toBe(33);
  });

  it('on the Mac drives REAPER and never plays the mix', async () => {
    server.mix = READY;
    await openLive();
    await userEvent.click(button('Play'));
    await waitFor(() => expect(server.transport.playing).toBe(true));
    expect(sound.plays).toBe(0);
  });

  it('switching stops the one left behind and keeps the spot', async () => {
    server.mix = READY;
    open();
    await userEvent.click(await appear('Play'));
    sound.at = 20;
    await waitFor(() => expect(readout()).toContain('1:20.0'));
    await userEvent.click(page.getByRole('radio', { name: 'On the Mac' }));
    expect(sound.paused).toBe(true);
    await waitFor(() => expect(server.transport).toMatchObject({ playing: false, position: 20 }));
    await userEvent.click(await appear('Play'));
    await appear('Pause');
    await userEvent.click(page.getByRole('radio', { name: 'On this phone' }));
    await waitFor(() => expect(server.transport.playing).toBe(false));
    expect(sound.paused).toBe(true);
    expect(sound.at).toBeGreaterThanOrEqual(20);
  });
});

describe('states', TIMEOUT, () => {
  const says = (text: RegExp) => waitFor(() => expect(document.body.textContent).toMatch(text));

  it('says it is reading, and when the project is empty', async () => {
    server.song = { ...SONG, length: 0, tracks: [], regions: [], markers: [], bars: [0] };
    open();
    await says(/Reading the song/);
    await says(/This project is empty/);
    expect(page.queryByRole('button', { name: 'Play' })).toBeNull();
  });

  it('asks an unpaired phone for the code, then shows the song', async () => {
    server.code = 'ABCD2345';
    open();
    await userEvent.type(await page.findByLabelText('Pairing code'), 'ABCD2345');
    await userEvent.click(button('Pair'));
    await appear('Play');
  });

  it('says that REAPER is not answering, and recovers on its own', async () => {
    await openLive();
    server.down = { status: 503, code: 'reaper_unreachable', message: 'REAPER is not answering. Check that it is open on the computer.' };
    await says(/REAPER is not answering/);
    expect(button('Play')).toBeDisabled();
    server.down = null;
    await waitFor(() => expect(button('Play')).toBeEnabled());
    expect(document.body.textContent).not.toMatch(/REAPER is not answering/);
  });

  it('says that the computer is gone when the network is', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Load failed'))));
    open();
    await says(/The computer is not answering/);
    expect(document.body.textContent).not.toMatch(/Load failed|Reading the song/);
  });

  it('renders, fails, and succeeds on one more try', async () => {
    open();
    await userEvent.click(await appear('Prepare mix'));
    await says(/Preparing the mix/);
    await waitFor(() => expect(server.renders).toBe(1));
    server.mix = { state: 'failed', error: 'REAPER could not render the mix.' };
    await says(/REAPER could not render the mix/);
    expect(server.renders).toBe(1);
    await userEvent.click(button('Try again'));
    await says(/Preparing the mix/);
    await waitFor(() => expect(server.renders).toBe(2));
    server.mix = READY;
    await waitFor(() => expect(button('Play')).toBeEnabled());
    expect(document.body.textContent).not.toMatch(/could not render|Preparing/);
  });

  it('says when the project changed since the mix, and keeps the old mix playable while the new one renders', async () => {
    server.mix = { ...READY, changes: 'a:6' } as Mix;
    open();
    await userEvent.click(await appear('Update mix'));
    await says(/keep listening to the previous mix/);
    expect(button('Play')).toBeEnabled();
  });

  it('offers a new mix only once the song is there: a render hides a song that has not arrived', async () => {
    let arrive!: () => void;
    server.songHeld = new Promise((resolve) => (arrive = resolve));
    server.mix = { ...READY, changes: 'a:6' } as Mix;
    open();
    await waitFor(() => expect(document.querySelector('audio')).toHaveAttribute('src'));
    expect(page.queryByRole('button', { name: 'Update mix' })).toBeNull();
    arrive();
    await userEvent.click(await appear('Update mix'));
    await says(/keep listening to the previous mix/);
    expect(button('Play')).toBeEnabled();
  });
});

describe('slips', TIMEOUT, () => {
  it('sends one request for two fast taps', async () => {
    await openLive();
    button('Play').click();
    button('Play').click();
    await appear('Pause');
    expect(server.commands).toEqual([{ action: 'play' }]);
    await userEvent.click(page.getByRole('radio', { name: 'On this phone' }));
    const prepare = await appear('Prepare mix');
    await waitFor(() => expect(prepare).toBeEnabled());
    prepare.click();
    prepare.click();
    await waitFor(() => expect(server.renders).toBe(1));
    await new Promise((r) => setTimeout(r, 50)); // a second request would have arrived
    expect(server.renders).toBe(1);
  });

  it('keeps the chosen mode over a reload, with nothing stuck', async () => {
    open();
    await appear('Play');
    await userEvent.click(page.getByRole('radio', { name: 'On the Mac' }));
    button('Play').click(); // reloaded while this is on its way
    close();
    open();
    await appear('Pause');
    expect(page.getByRole('radio', { name: 'On the Mac' })).toBeChecked();
    expect(button('Pause')).toBeEnabled();
  });

  it('explains a wrong, empty or padded code on the field and keeps what was typed', async () => {
    server.code = 'ABCD2345';
    open();
    const field = await page.findByLabelText('Pairing code');
    await userEvent.click(button('Pair'));
    expect(field).toHaveAccessibleDescription('Enter the code shown on the computer.');
    expect(server.pairs).toEqual([]);
    await userEvent.type(field, 'ABCD9999');
    await userEvent.click(button('Pair'));
    await waitFor(() => expect(field).toHaveAccessibleDescription('That code is not right. Check it on the computer.'));
    expect(field).toHaveValue('ABCD9999');
    await userEvent.clear(field);
    await userEvent.type(field, '  ABCD2345 ');
    await userEvent.click(button('Pair'));
    await appear('Play');
  });

  it('fills in the code a QR code brought, and drops it from the address once used', async () => {
    server.code = 'ABCD2345';
    history.replaceState(null, '', '/phone#code=ABCD2345');
    open();
    expect(await page.findByLabelText('Pairing code')).toHaveValue('ABCD2345');
    await userEvent.click(button('Pair'));
    await appear('Play');
    expect(location.hash).toBe('');
  });
});
