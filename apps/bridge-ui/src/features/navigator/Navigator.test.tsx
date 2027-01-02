// @vitest-environment jsdom
// The page against a stand-in for the phone's server: what a tap asks REAPER for, and what the phone plays itself.
import { flushSync } from 'react-dom';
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
    markerHeld: undefined as Promise<void> | undefined,
    /** What the other open projects hold: picking one puts it in `song` and `transport` */
    others: {} as Record<string, { song: typeof SONG; position: number }>,
    transport: { changes: 'a:7', projects: [{ id: 'a', name: 'Night Drive.rpp' }], playing: false, paused: false, recording: false, position: 0, repeat: false } as Transport,
    mix: { state: 'none' } as Mix,
    refuseProject: null as string | null,
    activate(id: string) {
      const { song, position } = s.others[id];
      s.others[s.transport.changes.split(':')[0]] = { song: s.song, position: s.transport.position };
      s.song = song;
      s.transport = { ...s.transport, changes: song.changes, playing: false, position };
    },
    code: null as string | null,
    down: null as Refused | null,
    commands: [] as Command[],
    takes: [] as { id: string; position: number; duration: number; created: number }[],
    uploads: [] as RequestInit[],
    rejectSave: false,
    renders: 0,
    pairs: [] as string[],
  };
  const refuse = (r: Refused) => new Response(JSON.stringify({ error: { code: r.code, message: r.message } }), { status: r.status });
  const ok = (body: unknown) => new Response(JSON.stringify(body));
  const state = (instance?: string) => ok({ instance, transport: s.mix.state === 'rendering' ? null : s.transport, mix: s.mix });
  vi.stubGlobal('fetch', vi.fn(async (path: string, init?: RequestInit) => {
    const url = new URL(path, location.href);
    const instance = url.searchParams.get('instance') ?? undefined;
    path = url.pathname;
    await new Promise((r) => setTimeout(r, 5));
    if (path === '/api/sketches') {
      if (init?.method !== 'POST') return ok({ takes: s.takes });
      s.uploads.push(init);
      if (s.rejectSave) return refuse({ status: 409, code: 'busy', message: 'Try again later.' });
      const take = { id: `voice-${s.takes.length}`, position: Number(url.searchParams.get('position')), duration: 2, created: Date.now() };
      s.takes.push(take);
      return ok(take);
    }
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
    if (path === '/api/state') return state(instance);
    if (path === '/api/mix') {
      s.renders += 1;
      s.mix = { state: 'rendering' };
      return ok({ mix: s.mix });
    }
    const c = body as Command;
    s.commands.push(c);
    if (c.action === 'marker') await s.markerHeld;
    if (c.action === 'project') {
      if (s.refuseProject) return refuse({ status: 409, code: 'refused', message: s.refuseProject });
      s.activate(c.id);
    }
    if (c.action === 'play') s.transport = { ...s.transport, playing: true };
    if (c.action === 'pause') s.transport = { ...s.transport, playing: false };
    if (c.action === 'seek') s.transport = { ...s.transport, position: c.position };
    if (c.action === 'repeat') s.transport = { ...s.transport, repeat: c.on };
    if (c.action === 'loop') s.transport = { ...s.transport, loopStart: c.start, loopEnd: c.end };
    return state(instance);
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
const listen = () => page.getByRole('combobox', { name: 'Listen' });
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

function fakeMic() {
  const stop = vi.fn();
  const stream = { getTracks: () => [{ stop }] };
  const getUserMedia = vi.fn(async () => stream);
  const start = vi.fn();
  const revoke = vi.fn();
  vi.stubGlobal('isSecureContext', true);
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { mediaDevices: { getUserMedia } }));
  vi.stubGlobal('URL', class extends URL {
    static override createObjectURL = () => 'blob:preview';
    static override revokeObjectURL = revoke;
  });
  vi.stubGlobal('Blob', class extends Blob {
    override async arrayBuffer() { return new ArrayBuffer(2); }
  });
  vi.stubGlobal('MediaRecorder', class {
    state = 'inactive';
    ondataavailable!: (event: { data: Blob }) => void;
    onstop!: () => void;
    start() { this.state = 'recording'; start(); }
    stop() {
      this.state = 'inactive';
      this.ondataavailable({ data: new Blob(['voice']) });
      this.onstop();
    }
  });
  const context = vi.fn(() => ({ decodeAudioData: async () => ({
    length: 3, numberOfChannels: 2, getChannelData: (channel: number) => [-1, channel, 1],
  }) }));
  vi.stubGlobal('OfflineAudioContext', context);
  return { getUserMedia, start, stream, stop, revoke, context };
}

describe('main controls', TIMEOUT, () => {
  it('offers phone recording and explains when the link needs HTTPS', async () => {
    await openLive();
    await userEvent.click(button('Voice sketches'));
    expect(page.getByText(/HTTPS/)).toBeInTheDocument();
    expect(document.querySelector('input[accept="audio/*"][capture]')).not.toBeNull();
  });

  it('previews and retakes locally, then retries raw mono PCM at the exact spot tapped, even after seeking', async () => {
    const mic = fakeMic();
    server.transport.position = 16.12345;
    server.takes.push({ id: 'old', position: 2, duration: 1, created: 1 });
    await openLive();
    await userEvent.click(button('Voice sketches'));
    expect(mic.getUserMedia).not.toHaveBeenCalled();
    await userEvent.click(button('Next bar'));
    await userEvent.click(button('Record'));
    await userEvent.click(await appear('Stop recording'));
    expect(mic.stop).toHaveBeenCalled();
    expect(page.getByLabelText('Preview take')).toHaveAttribute('controls');
    await userEvent.click(button('Retake'));
    expect(mic.revoke).toHaveBeenCalledWith('blob:preview');
    await userEvent.click(page.getByLabelText('Play song from here'));
    await userEvent.click(button('Record'));
    await waitFor(() => expect(server.commands.at(-1)).toEqual({ action: 'play', position: 16.12345 }));
    await userEvent.click(button('Stop recording'));
    expect(server.uploads).toHaveLength(0);
    server.rejectSave = true;
    await userEvent.click(button('Save take'));
    const retry = await appear('Retry save');
    expect(page.getByLabelText('Preview take')).toBeInTheDocument();
    server.rejectSave = false;
    await userEvent.click(retry);
    expect(await page.findByLabelText('Take 2 at 1:16.1')).toHaveAttribute('src', '/api/sketches?project=a&id=voice-1');
    expect(page.getByLabelText('Take 1 at 1:02.0')).toHaveAttribute('controls');
    expect(mic.context).toHaveBeenCalledWith(1, 1, 24000);
    expect(server.takes[1].position).toBe(16.12345);
    expect(server.uploads[1].headers).toEqual({ 'content-type': 'application/octet-stream' });
    expect([...new Uint8Array(server.uploads[1].body as ArrayBuffer)]).toEqual([0, 128, 0, 64, 255, 127]);
  });

  it('offers a file after denial and releases permission granted after closing', async () => {
    const mic = fakeMic();
    mic.getUserMedia.mockRejectedValueOnce(new Error('Denied'));
    await openLive();
    await userEvent.click(button('Voice sketches'));
    await userEvent.click(button('Record'));
    expect(await page.findByRole('alert')).toHaveTextContent('Allow microphone access');
    expect(page.getByLabelText('Record or choose audio')).toBeInTheDocument();
    let allow!: () => void;
    mic.getUserMedia.mockImplementationOnce(() => new Promise((resolve) => { allow = () => resolve(mic.stream); }));
    await userEvent.click(button('Record'));
    await userEvent.click(button('Voice sketches'));
    allow();
    await waitFor(() => expect(mic.stop).toHaveBeenCalled());
    expect(mic.start).not.toHaveBeenCalled();
  });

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

  it('clears the loop, once, and only when there is one', async () => {
    await openLive();
    await userEvent.click(button('Loop options'));
    expect(button('Clear loop')).toBeDisabled();
    await userEvent.click(button(/^Verse/));
    await userEvent.click(button('Loop section'));
    await waitFor(() => expect(button('Clear loop')).toBeEnabled());
    button('Clear loop').click();
    button('Clear loop').click();
    await waitFor(() => expect(button('Clear loop')).toBeDisabled());
    expect(server.commands.filter((c) => c.action === 'loop')).toEqual([{ action: 'loop', start: 16, end: 32 }, { action: 'loop' }]);
    expect(page.queryByText(/Looping bar/)).toBeNull();
  });

  it('sets both ends of a loop from the options, which stay open until they are closed', async () => {
    await openLive();
    expect(page.queryByRole('button', { name: 'Loop from here' })).toBeNull();
    await userEvent.click(button('Loop options'));
    await userEvent.click(button(/^Verse/));
    await waitFor(() => expect(server.transport.position).toBe(16));
    await userEvent.click(button('Loop from here'));
    await userEvent.click(button(/^Chorus/));
    await waitFor(() => expect(server.transport.position).toBe(32));
    await userEvent.click(button('Loop to here'));
    await waitFor(() => expect(server.transport).toMatchObject({ loopStart: 16, loopEnd: 32 }));
    await userEvent.click(button('Loop options'));
    expect(page.queryByRole('button', { name: 'Loop from here' })).toBeNull();
  });

  it('copies the section’s name alone, and has nothing to copy outside one', async () => {
    const write = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText: write } }));
    await openLive();
    await userEvent.click(button(/^Chorus/));
    await waitFor(() => expect(server.transport.position).toBe(32));
    button('Copy the name Chorus').click();
    await waitFor(() => expect(page.getByText('Copied')).toBeInTheDocument());
    expect(write.mock.calls).toEqual([['Chorus']]);
    expect(button('Copy position')).toBeInTheDocument();
    expect(server.commands).toEqual([{ action: 'seek', position: 32 }]);
    // The last region ends at 56, the song at 80
    server.transport = { ...server.transport, position: 60 };
    await waitFor(() => expect(page.getByText('No section')).toBeInTheDocument());
    expect(page.queryByRole('button', { name: /^Copy the name/ })).toBeNull();
  });

  it('lists the sections and markers as one strip of tags, in the song’s order and REAPER’s colours', async () => {
    server.song = { ...SONG, regions: SONG.regions.map((r) => (r.name === 'Verse' ? { ...r, color: 0xf3a6c0 } : r)) };
    await openLive();
    const tags = within(page.getByRole('list', { name: 'Sections and markers' })).getAllByRole('button');
    expect(tags.map((t) => t.textContent)).toEqual(['Introbar 5.1', 'Versebar 13.1', 'Chorusbar 21.1', 'fix snarebar 25.1']);
    expect(tags.map((t) => t.querySelector('svg') !== null)).toEqual([false, false, false, true]);
    expect(tags[1].querySelector('[style]')).toHaveStyle({ color: 'rgb(243, 166, 192)' });
    expect(tags[3]).toHaveAccessibleName('fix snare bar 25.1, marker');
    await userEvent.click(tags[3]);
    await waitFor(() => expect(server.commands).toEqual([{ action: 'seek', position: 40 }]));
    expect(tags.map((t) => t.getAttribute('aria-current'))).toEqual([null, null, 'true', null]);
  });

  it('opens the bridge page from the logo in the same tab, and the website in a new one before the phone is paired', async () => {
    const opens = (name: string) => ['href', 'target'].map((a) => page.getByRole('link', { name }).getAttribute(a));
    await openLive();
    expect(opens('MCP Bridge')).toEqual(['/bridge', null]);
    openSecond();
    await picker();
    expect(opens('MCP Bridge')).toEqual(['/bridge', null]);
    close();
    server.code = 'ABCD2345';
    open();
    await appear('Pair');
    expect(opens('reaper-mcp website')).toEqual([expect.stringMatching(/\/docs$/), '_blank']);
  });

  it('ends with the footer, also before the phone is paired', async () => {
    const links = () => within(page.getByRole('contentinfo')).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('target')]);
    const all = [
      ['Docs', expect.stringMatching(/\/docs$/), '_blank'],
      ['Ask on Discord', expect.stringContaining('discord.gg'), '_blank'],
      ['Report an issue', 'https://github.com/mthines/reaper-mcp/issues', '_blank'],
      ['GitHub', 'https://github.com/mthines/reaper-mcp', '_blank'],
    ];
    await openLive();
    expect(links()).toEqual(all);
    close();
    server.code = 'ABCD2345';
    open();
    await appear('Pair');
    expect(links()).toEqual(all);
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

  it('adds a marker where it was pressed, also while the song plays on', async () => {
    await openLive();
    await userEvent.click(button(/^Verse/));
    await waitFor(() => expect(readout()).toContain('13.1'));
    await userEvent.click(button('Add marker'));
    const field = () => page.getByLabelText('Marker at bar 13.1 (1:16.0)');
    expect(field()).toHaveFocus();
    server.transport = { ...server.transport, position: 24 };
    await waitFor(() => expect(readout()).toContain('17.1'));
    await userEvent.type(field(), 'too loud');
    server.down = { status: 409, code: 'refused', message: 'REAPER is recording.' };
    await userEvent.click(button('Save'));
    await waitFor(() => expect(page.getAllByText('REAPER is recording.')[0]).toBeInTheDocument());
    expect(field()).toHaveValue('too loud');
    server.down = null;
    await waitFor(() => expect(button('Save')).toBeEnabled());
    await userEvent.type(field(), '{Enter}');
    await waitFor(() => expect(server.commands.at(-1)).toEqual({ action: 'marker', position: 16, name: 'too loud' }));
    await waitFor(() => expect(page.queryByLabelText(/^Marker at/)).toBeNull());
    expect(button('Add marker')).toHaveFocus();
    const sent = server.commands.length;
    await userEvent.click(button('Add marker'));
    await userEvent.type(page.getByLabelText(/^Marker at/), 'never mind{Escape}');
    await userEvent.click(button('Add marker'));
    await userEvent.click(button('Cancel'));
    expect(page.queryByLabelText(/^Marker at/)).toBeNull();
    expect(server.commands).toHaveLength(sent);
  });

  it('keeps the next marker’s form open when a cancelled one is answered late', async () => {
    await openLive();
    let answer = () => undefined as void;
    server.markerHeld = new Promise((r) => { answer = r; });
    await userEvent.click(button('Add marker'));
    await userEvent.click(button('Save'));
    await userEvent.click(button('Cancel'));
    await userEvent.click(button('Add marker'));
    await userEvent.type(page.getByLabelText(/^Marker at/), 'second');
    answer();
    await new Promise((r) => setTimeout(r, 50)); // the late answer would have closed it
    expect(page.getByLabelText(/^Marker at/)).toHaveValue('second');
  });
});

describe('listening modes', TIMEOUT, () => {
  it('shows the chosen one as an icon, and lists both', async () => {
    await openLive();
    const icon = () => listen().parentElement?.querySelector('svg')?.innerHTML;
    expect(within(listen()).getAllByRole('option').map((o) => o.textContent)).toEqual(['On this phone', 'On the Mac']);
    expect(listen()).toHaveDisplayValue('On the Mac');
    const mac = icon();
    await userEvent.selectOptions(listen(), 'On this phone');
    expect(listen()).toHaveDisplayValue('On this phone');
    expect(icon()).toBeTruthy();
    expect(icon()).not.toBe(mac);
  });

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
    await userEvent.selectOptions(listen(), 'On the Mac');
    expect(sound.paused).toBe(true);
    await waitFor(() => expect(server.transport).toMatchObject({ playing: false, position: 20 }));
    await userEvent.click(await appear('Play'));
    await appear('Pause');
    await userEvent.selectOptions(listen(), 'On this phone');
    await waitFor(() => expect(server.transport.playing).toBe(false));
    expect(sound.paused).toBe(true);
    expect(sound.at).toBeGreaterThanOrEqual(20);
  });
});

/** A second open project, shorter and parked at second 6 */
function openSecond(name = 'Slow Song.rpp') {
  server.others = { b: { song: { ...SONG, project: name, changes: 'b:7', length: 20, regions: [{ id: 1, name: 'Ballad', start: 0, end: 20 }], markers: [] }, position: 6 } };
  server.transport.projects = [...server.transport.projects, { id: 'b', name }];
}
const picker = () => page.findByRole('combobox', { name: 'Project' }, { timeout: 10_000 });

/** Fingers on a map 400 px wide that starts at x = 100: each step is [pointer, event, x] */
function touch(...steps: [number, 'down' | 'move' | 'up', number][]) {
  const map = page.getByRole('slider');
  Object.assign(map, { setPointerCapture: () => undefined, getBoundingClientRect: () => ({ left: 100, width: 400 }) });
  for (const [pointerId, kind, clientX] of steps) {
    flushSync(() => void map.dispatchEvent(Object.assign(new MouseEvent(`pointer${kind}`, { bubbles: true, clientX }), { pointerId })));
  }
}
const tap = (x: number) => touch([1, 'down', x], [1, 'up', x]);
/** Seconds the map shows, read off what it draws */
const inView = () => {
  const [start, , span] = (document.querySelector('[role=slider] svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number);
  return [start, start + span];
};

describe('zooms the song map', TIMEOUT, () => {
  it('with a pinch around the fingers, which moves nothing in REAPER', async () => {
    await openLive();
    // 80 s over 400 px. Fingers at 20 s and 40 s move to 10 s and 50 s: twice as close, 30 s still between them
    touch([1, 'down', 200], [2, 'down', 300], [1, 'move', 150], [2, 'move', 350], [1, 'up', 150], [2, 'up', 350]);
    await waitFor(() => expect(inView()).toEqual([15, 55]));
    await new Promise((r) => setTimeout(r, 50)); // a seek would have arrived
    expect(server.commands).toEqual([]);
  });

  it('then drags the view, and a tap goes to the time under it', async () => {
    await openLive();
    touch([1, 'down', 200], [2, 'down', 300], [1, 'move', 150], [2, 'move', 350], [1, 'up', 150], [2, 'up', 350]);
    touch([1, 'down', 300], [1, 'move', 200], [1, 'up', 200]);
    await waitFor(() => expect(inView()).toEqual([25, 65]));
    touch([1, 'down', 300], [1, 'move', -900], [1, 'up', -900]);
    await waitFor(() => expect(inView()).toEqual([40, 80])); // not past the end
    expect(server.commands).toEqual([]);
    tap(200);
    await waitFor(() => expect(server.commands).toEqual([{ action: 'seek', position: 50 }]));
  });

  it('with the buttons and the keyboard, around the playhead, and back to the whole song', async () => {
    server.transport.position = 40;
    await openLive();
    expect(button('Zoom out')).toBeDisabled();
    await userEvent.click(button('Zoom in'));
    await waitFor(() => expect(inView()).toEqual([20, 60]));
    page.getByRole('slider').focus();
    await userEvent.keyboard('+');
    await waitFor(() => expect(inView()).toEqual([30, 50]));
    await userEvent.keyboard('-');
    await waitFor(() => expect(inView()).toEqual([20, 60]));
    await userEvent.click(button('Whole song'));
    await waitFor(() => expect(inView()).toEqual([0, 80]));
    expect(button('Whole song')).toBeDisabled();
    for (let i = 0; i < 5; i++) await userEvent.click(button('Zoom in'));
    await waitFor(() => expect(inView()).toEqual([38, 42]));
    expect(button('Zoom in')).toBeDisabled();
  });

  it('while REAPER does not answer, too', async () => {
    await openLive();
    server.down = { status: 503, code: 'reaper_unreachable', message: 'REAPER is not answering.' };
    await waitFor(() => expect(button('Play')).toBeDisabled());
    await userEvent.click(button('Zoom in'));
    await waitFor(() => expect(inView()).toEqual([0, 40]));
    tap(300);
    expect(readout()).toContain('1:00.0');
  });
});

describe('view follows', TIMEOUT, () => {
  it('to a section, a marker and a bar, at the same zoom', async () => {
    await openLive();
    await userEvent.click(button('Zoom in'));
    await userEvent.click(button('Zoom in'));
    await waitFor(() => expect(inView()).toEqual([0, 20]));
    await userEvent.click(button(/^Verse/)); // 16 to 32 s: it starts in view, but its end does not fit there
    await waitFor(() => expect(inView()).toEqual([14, 34]));
    await userEvent.click(button(/^Chorus/)); // 32 to 56 s: longer than the view, which starts just before it
    await waitFor(() => expect(inView()).toEqual([30, 50]));
    await userEvent.click(button('Previous marker'));
    await waitFor(() => expect(inView()).toEqual([14, 34]));
    await userEvent.click(button('Previous bar'));
    await waitFor(() => expect(inView()).toEqual([14, 34])); // second 14 shows already
    await waitFor(() => expect(button('Previous bar')).toBeEnabled());
    await userEvent.click(button('Previous bar'));
    await waitFor(() => expect(inView()).toEqual([10, 30]));
  });

  it('the playhead over the edge, but not once the person looked elsewhere', async () => {
    server.mix = READY;
    open();
    await userEvent.click(await appear('Play'));
    await userEvent.click(button('Zoom in'));
    await userEvent.click(button('Zoom in'));
    await waitFor(() => expect(inView()).toEqual([0, 20]));
    sound.at = 20.5;
    await waitFor(() => expect(inView()).toEqual([18.5, 38.5]));
    touch([1, 'down', 400], [1, 'move', 100], [1, 'up', 100]);
    await waitFor(() => expect(inView()).toEqual([33.5, 53.5]));
    sound.at = 25;
    await waitFor(() => expect(readout()).toContain('1:25.0'));
    await waitFor(() => expect(inView()).toEqual([33.5, 53.5]));
  });

  it('a project change to the whole new song', async () => {
    openSecond();
    await openLive();
    await userEvent.click(button('Zoom in'));
    await userEvent.selectOptions(await picker(), 'Slow Song.rpp');
    await appear('Zoom in');
    await waitFor(() => expect(inView()).toEqual([0, 20]));
  });
});

describe('project picker', TIMEOUT, () => {
  it('lists takes for the raw tab ID on its own instance and cancels a count-in when leaving it', async () => {
    const mic = fakeMic();
    openSecond();
    server.transport.projects[1].instance = 'studio';
    await openLive();
    const select = await picker();
    await userEvent.selectOptions(select, 'Slow Song.rpp');
    await waitFor(() => expect(button(/^Ballad/)).toBeInTheDocument());
    await userEvent.click(button('Voice sketches'));
    expect(fetch).toHaveBeenCalledWith('/api/sketches?project=b&instance=studio', expect.anything());
    await userEvent.click(page.getByLabelText('3-second count-in'));
    await userEvent.click(button('Record'));
    await page.findByText('Recording in 3…');
    await userEvent.selectOptions(select, 'a');
    await waitFor(() => expect(mic.stop).toHaveBeenCalled());
    expect(mic.start).not.toHaveBeenCalled();
    expect(server.uploads).toHaveLength(0);
  });

  it('groups projects by instance and sends the selected tab to its own REAPER', async () => {
    openSecond();
    server.transport.projects[1].instance = 'studio';
    await openLive();
    const select = await picker();
    expect([...select.querySelectorAll('optgroup')].map((g) => g.label)).toEqual(['Main REAPER', 'studio']);
    await userEvent.selectOptions(select, 'Slow Song.rpp');
    await waitFor(() => expect(button(/^Ballad/)).toBeInTheDocument());
    expect(select).toHaveDisplayValue('Slow Song.rpp');
    expect(fetch).toHaveBeenCalledWith('/api/song?instance=studio', expect.anything());
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/transport?instance=studio', expect.objectContaining({ body: JSON.stringify({ action: 'project', id: 'b' }) })));
  });

  it('goes to the chosen project with one request and shows its song and position', async () => {
    openSecond();
    await openLive();
    expect(await picker()).toHaveDisplayValue('Night Drive.rpp');
    expect((await picker()).querySelector('optgroup')).toBeNull();
    await userEvent.selectOptions(await picker(), 'Slow Song.rpp');
    await waitFor(() => expect(button(/^Ballad/)).toBeInTheDocument());
    expect(await picker()).toHaveDisplayValue('Slow Song.rpp');
    expect(page.queryByRole('button', { name: /^Chorus/ })).toBeNull();
    expect(readout()).toContain('1:06.0');
    expect(server.commands).toEqual([{ action: 'project', id: 'b' }]);
  });

  it('is a labelled control the keyboard reaches between the logo and the listening button', async () => {
    openSecond();
    await openLive();
    const select = await picker();
    await userEvent.tab();
    expect(page.getByRole('link', { name: 'MCP Bridge' })).toHaveFocus();
    await userEvent.tab();
    expect(select).toHaveFocus();
    await userEvent.tab();
    expect(listen()).toHaveFocus();
  });

  it('follows a project opened on the computer, and is not there for one project', async () => {
    await openLive();
    expect(page.queryByRole('combobox', { name: 'Project' })).toBeNull();
    expect(page.getByRole('heading', { level: 1 })).toHaveTextContent('Night Drive');
    openSecond();
    server.activate('b');
    await waitFor(() => expect(page.getByRole('combobox', { name: 'Project' })).toHaveDisplayValue('Slow Song.rpp'));
  });
});

describe('mix of another project', TIMEOUT, () => {
  it.each([
    ['here', async () => userEvent.selectOptions(await picker(), 'Slow Song.rpp')],
    ['on the computer', async () => server.activate('b')],
  ])('stops when the project is changed %s, and plays again on the way back', async (_where, change) => {
    openSecond();
    server.mix = READY;
    open();
    await userEvent.click(await appear('Play'));
    sound.at = 20;
    await waitFor(() => expect(readout()).toContain('1:20.0'));
    await change();
    await appear('Prepare mix');
    expect(sound.paused).toBe(true);
    expect(button('Play')).toBeDisabled();
    expect(readout()).toContain('1:06.0');
    expect(document.querySelector('audio')).not.toHaveAttribute('src');
    await userEvent.selectOptions(await picker(), 'Night Drive.rpp');
    await waitFor(() => expect(button('Play')).toBeEnabled());
    expect(document.querySelector('audio')).toHaveAttribute('src', '/api/mix/a1');
  });
});

describe('picker states', TIMEOUT, () => {
  it('says why it stayed, and the next try works', async () => {
    openSecond();
    server.refuseProject = 'That project is no longer open in REAPER.';
    await openLive();
    await userEvent.selectOptions(await picker(), 'Slow Song.rpp');
    expect(await page.findByRole('alert')).toHaveTextContent('That project is no longer open in REAPER.');
    expect(await picker()).toHaveDisplayValue('Night Drive.rpp');
    server.refuseProject = null;
    await userEvent.selectOptions(await picker(), 'Slow Song.rpp');
    await waitFor(() => expect(page.queryByRole('alert')).toBeNull());
    await waitFor(async () => expect(page.getByRole('combobox', { name: 'Project' })).toHaveDisplayValue('Slow Song.rpp'));
  });

  it('waits while REAPER renders or does not answer', async () => {
    openSecond();
    await openLive();
    server.mix = { state: 'rendering' };
    await waitFor(() => expect(page.getByRole('combobox', { name: 'Project' })).toBeDisabled());
    server.mix = { state: 'none' };
    await waitFor(() => expect(page.getByRole('combobox', { name: 'Project' })).toBeEnabled());
    server.down = { status: 503, code: 'reaper_unreachable', message: 'REAPER is not answering.' };
    await waitFor(() => expect(page.getByRole('combobox', { name: 'Project' })).toBeDisabled());
  });

  it('tells unsaved and same-named projects apart', async () => {
    server.transport.projects = [{ id: 'a', name: 'Song.rpp' }, { id: 'b', name: '' }, { id: 'c', name: 'Song.rpp' }, { id: 'd', name: '' }, { id: 'e', name: 'Other.rpp' }];
    await openLive();
    expect([...(await picker()).querySelectorAll('option')].map((o) => o.textContent))
      .toEqual(['Song.rpp (tab 1)', 'Unsaved project (tab 2)', 'Song.rpp (tab 3)', 'Unsaved project (tab 4)', 'Other.rpp']);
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
    await userEvent.selectOptions(listen(), 'On this phone');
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
    await userEvent.selectOptions(listen(), 'On the Mac');
    button('Play').click(); // reloaded while this is on its way
    close();
    open();
    await appear('Pause');
    expect(listen()).toHaveDisplayValue('On the Mac');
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
