/**
 * The status feed and page settings of mcp_bridge.lua, run in real Lua (wasmoon) against the fake
 * ReaScript API with an in-memory ExtState — the channel the web status page reads and writes.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';
import { ensureBridgeAutostart } from './cli.js';

const REAPER_DIR = join(__dirname, '../../../reaper');
const FAKE_SRC = readFileSync(join(__dirname, '__fixtures__/fake_reaper.lua'), 'utf8');
const SCRIPTS = '/reaper/Scripts/';
const BRIDGE_DIR = `${SCRIPTS}mcp_bridge_data/`;
const LIBS = ['mcp_plan_lib.lua', 'mcp_actions_lib.lua', 'mcp_tracks_lib.lua', 'mcp_project_lib.lua', 'mcp_items_lib.lua', 'mcp_envelopes_lib.lua', 'mcp_recording_lib.lua', 'mcp_edit_views_lib.lua', 'mcp_arrange_lib.lua', 'mcp_midi_lib.lua', 'mcp_mixing_lib.lua', 'mcp_render_lib.lua', 'mcp_fxtags_lib.lua', 'mcp_navigator_lib.lua', 'mcp_remote_lib.lua'];

interface Entry { n: number; t: number; c: string; ok: boolean; s?: string; p?: string; e?: string; r?: Record<string, unknown> }
type Row = [number, number, number, number, number];
interface History { v: number; size: number; b: Row[] }
interface LongHistory { v: number; tiers: Array<{ size: number; b: Row[] }> }
interface Session { id: string; dir?: string; client?: string; commands: number; errors: number; ended?: boolean }
interface Status {
  commands: number;
  errors: number;
  recent: Entry[];
  /** Set only in a second REAPER made with `reaper-mcp instance create` */
  instance?: string;
  sessions: Session[];
  settings: { paused: boolean; readonly: boolean; openOnStart: boolean; dev: boolean; autostart: boolean };
  health: { sws: boolean; jsfx: boolean; outdated: boolean; autostart: boolean };
  web?: { stuck: number; limit: number };
  control: { token: string; canRestart: boolean; canUpdate: boolean; restartCause: string; canInstallSidecar?: boolean; sidecar?: { kind: string; state: string; log?: string[] }; reapack?: boolean; changed?: boolean; update?: { kind: string; state: string } };
}

let engine: LuaEngine | undefined;
afterEach(() => {
  engine?.global.close();
  engine = undefined;
});

/** Extra files: a bare name lands in the bridge folder (left by an earlier run, the restart tests), an absolute path as is. */
async function startBridge(setup = '', files: Record<string, string> = {}) {
  const factory = new LuaFactory();
  await factory.mountFile(`${SCRIPTS}mcp_bridge.lua`, readFileSync(join(REAPER_DIR, 'mcp_bridge.lua'), 'utf8'));
  for (const lib of LIBS) await factory.mountFile(SCRIPTS + lib, readFileSync(join(REAPER_DIR, lib), 'utf8'));
  await factory.mountFile(`${BRIDGE_DIR}.keep`, '');
  for (const [name, content] of Object.entries(files)) await factory.mountFile(name.startsWith('/') ? name : BRIDGE_DIR + name, content);
  const lua = await factory.createEngine();
  engine = lua;
  await lua.doString(FAKE_SRC);
  await lua.doString(`
    local api = new_fake({ tracks = { { name = "Kick" } } })
    ext = {}
    api.GetResourcePath = function() return "/reaper" end
    api.GetPlayState = function() return 0 end
    api.GetProjectPath = function() return "/reaper/projects" end
    api.get_ini_file = function() return "/reaper/reaper.ini" end
    api.time_precise = os.clock
    api.defer = function(fn) next_tick = fn end
    api.CF_GetSWSVersion = false -- no SWS installed
    api.GetExtState = function(s, k) return ext[s .. "/" .. k] or "" end
    api.SetExtState = function(s, k, v) ext[s .. "/" .. k] = v end
    api.DeleteExtState = function(s, k) ext[s .. "/" .. k] = nil end
    api.atexit = function(fn) on_exit = fn end
    ${setup}
    reaper = setmetatable(api, { __index = function() return function() end end })
    dofile("${SCRIPTS}mcp_bridge.lua")
  `);

  let seq = 0;
  const tick = () => lua.doString('next_tick()');
  return {
    async send(type: string, params: Record<string, unknown> = {}, session?: Record<string, string>) {
      const id = `t${++seq}`;
      lua.global.set('CMD', JSON.stringify({ id, type, params, ...session }));
      const body: string = await lua.doString(`
        local f = assert(io.open("${BRIDGE_DIR}command_${id}.json", "w")); f:write(CMD); f:close()
        f = assert(io.open("${BRIDGE_DIR}_notify", "w")); f:write("${id}\\n"); f:close()
        next_tick()
        f = assert(io.open("${BRIDGE_DIR}response_${id}.json", "r"))
        local body = f:read("a"); f:close()
        return body
      `);
      return JSON.parse(body) as { success: boolean; error?: string; data?: unknown; _page?: string };
    },
    async set(key: string, value: string) {
      lua.global.set('V', value);
      await lua.doString(`ext["MCPBridge/${key}"] = V`);
    },
    async status(): Promise<Status> {
      // Publishing is throttled to 5/s; wait it out so the next tick publishes
      await new Promise((r) => setTimeout(r, 250));
      await tick();
      return JSON.parse(await lua.doString('return ext["MCPBridge/status"]')) as Status;
    },
    /** A Lua global (or any expression) from the bridge's state */
    async eval(expr: string): Promise<unknown> {
      return lua.doString(`return ${expr}`);
    },
    async ext(key: string): Promise<string | null> {
      return (await lua.doString(`return ext["MCPBridge/${key}"]`)) ?? null;
    },
    /** REAPER quits (or the script stops): runs the bridge's atexit handler. */
    async exit() {
      await lua.doString('on_exit()');
    },
    /** Start the installed script again without closing REAPER or clearing ExtState. */
    async rerun() {
      await lua.doString(`on_exit(); dofile("${SCRIPTS}mcp_bridge.lua")`);
    },
    async file(name: string): Promise<string | null> {
      return (await lua.doString(`
        local f = io.open("${BRIDGE_DIR}${name}", "r")
        if not f then return nil end
        local body = f:read("a"); f:close()
        return body
      `)) ?? null;
    },
  };
}

const A = { sessionId: 'sess-a', sessionDir: '/work/song-a', sessionClient: 'claude-code' };
const B = { sessionId: 'sess-b', sessionDir: '/work/song-b' };

describe('bridge status feed', () => {
  it('groups commands by the session that sent them', async () => {
    const bridge = await startBridge();
    await bridge.send('get_project_info', {}, A);
    await bridge.send('list_tracks', {}, A);
    await bridge.send('no_such_command', {}, B);

    const { sessions, recent } = await bridge.status();
    expect(sessions).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'sess-a', dir: '/work/song-a', client: 'claude-code', commands: 2, errors: 0 }),
      expect.objectContaining({ id: 'sess-b', commands: 1, errors: 1 }),
    ]));
    expect(recent.map((e) => e.s)).toEqual(['sess-b', 'sess-a', 'sess-a']);
  });

  it('keeps an idle session alive from its ping and marks it ended on goodbye', async () => {
    const bridge = await startBridge();
    await bridge.send('_session', {}, A);
    const first = await bridge.status();
    expect(first.commands).toBe(0); // pings aren't logged as commands
    expect(first.sessions).toEqual([expect.objectContaining({ id: 'sess-a', commands: 0 })]);

    await bridge.send('_session', { ended: 1 }, A);
    const { sessions } = await bridge.status();
    expect(sessions[0].ended).toBe(true);
  });

  it('counts a system error as an error, a refused request only as a command', async () => {
    const bridge = await startBridge();
    const refused = await bridge.send('get_track_properties', { trackIndex: 99999 }, A);
    expect(refused.success).toBe(false);
    await bridge.send('no_such_command', {}, A);

    const status = await bridge.status();
    expect(status.commands).toBe(2);
    expect(status.errors).toBe(1);
    expect(status.sessions[0]).toMatchObject({ commands: 2, errors: 1 });
    // The timeline publishes at most once a second
    await new Promise((r) => setTimeout(r, 1000));
    await bridge.status();
    const buckets = JSON.parse((await bridge.ext('history')) ?? '{}').b as number[][];
    expect(buckets.reduce((sum, b) => sum + b[2], 0)).toBe(1);
  });

  it('captures request params for the details drawer', async () => {
    const bridge = await startBridge();
    await bridge.send('get_track_properties', { trackIndex: 0 }, A);
    const { recent } = await bridge.status();
    expect(JSON.parse(recent[0].p as string)).toEqual({ trackIndex: 0 });
  });

  it('logs an array param as JSON, not as the raw text the command parser left it in', async () => {
    const bridge = await startBridge();
    const updates = [{ trackIndex: 0, fxIndex: 0, paramIndex: 2, value: 0.5 }];
    await bridge.send('set_multiple_fx_parameters', { updates }, A);
    const { recent } = await bridge.status();
    expect(JSON.parse(recent[0].p as string)).toEqual({ updates });
  });
});

describe('measurement results in the log', () => {
  it('keeps meter readings, rounded, and nothing for other commands', async () => {
    const bridge = await startBridge('api.Track_GetPeakInfo = function(_, ch) return ch == 0 and 0.5 or 0.25 end');
    await bridge.send('read_track_meters', { trackIndex: 0 });
    await bridge.send('get_project_info', {});
    const { recent } = await bridge.status();
    expect(recent[1].r).toEqual({ peakL: -6.02, peakR: -12.04, rmsL: -9.03, rmsR: -15.05 });
    expect(recent[0].r).toBeUndefined();
  });

  it('folds the spectrum into 48 log-spaced bands, loudest bin each', async () => {
    // 2048 bins at 48 kHz / 4096: ~11.7 Hz per bin; -20 dB around 1 kHz, -80 dB elsewhere
    const bridge = await startBridge(`
      api.GetSetProjectInfo = function() return 48000 end
      api.TrackFX_GetParam = function() return 4096 end
      api.gmem_read = function(i)
        i = i - 4100 -- track 0's analyzer block (slot 1)
        if i == 0 then return 2048 elseif i == 1 then return -3 elseif i == 2 then return -12 end
        local hz = (i - 3) * 48000 / 4096
        return (hz > 900 and hz < 1100) and -20 or -80
      end
    `);
    const res = await bridge.send('read_track_spectrum', { trackIndex: 0, fftSize: 4096 });
    expect(res.error).toBeUndefined();
    const r = (await bridge.status()).recent[0].r as { bands: number[]; peakDb: number; sampleRate: number };
    expect(r).toMatchObject({ peakDb: -3, sampleRate: 48000, fftSize: 4096 });
    expect(r.bands).toHaveLength(48);
    const loud = r.bands.flatMap((v, b) => (v === -20 ? [20 * 1000 ** ((b + 0.5) / 48)] : []));
    expect(loud.length).toBeGreaterThan(0);
    for (const hz of loud) {
      expect(hz).toBeGreaterThan(800);
      expect(hz).toBeLessThan(1250);
    }
  });
  it('reuses a track\'s render until a command that writes runs, and renders several tracks in one pass', async () => {
    const bridge = await startBridge(`
      api.CF_Json_Parse = false
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF"); f:close()
      end
    `);
    type Res = { success: boolean; error?: string; data?: { cached: boolean; wavPath: string } };
    const render = () => bridge.send('render_track_to_wav', { trackIndex: 0, startTime: 0, endTime: 5, commandId: 'abc' }) as Promise<Res>;

    const first = await render();
    expect(first.error).toBeUndefined();
    expect(first.data).toMatchObject({ cached: false });
    const again = await render();
    expect(again.data).toMatchObject({ cached: true, wavPath: first.data?.wavPath });

    // Reading changes nothing: still the same render
    await bridge.send('get_project_info');
    expect(((await render()) as Res).data?.cached).toBe(true);

    // So does previewing a plan
    const preview = await bridge.send('run_plan', { ops: JSON.stringify([{ op: 'add_track', name: 'Bass' }]), dryRun: true });
    expect(preview.data).toMatchObject({ dryRun: true, valid: true });
    expect(((await render()) as Res).data?.cached).toBe(true);

    // A command that writes makes it stale
    await bridge.send('set_track_property', { trackIndex: 0, property: 'volume', value: -3 });
    const after = await render();
    expect(after.data).toMatchObject({ cached: false });
  });

  it('answers render_tracks_to_wav with one result per track from a JSON array', async () => {
    const bridge = await startBridge(`
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF"); f:close()
      end
    `);
    // Without CF_Json_Parse the command parser hands an array over as a string
    const res = (await bridge.send('render_tracks_to_wav', { trackIndices: '[0]', startTime: 0, endTime: 5, commandId: 'abc' })) as {
      success: boolean; error?: string; data?: { tracks: { trackIndex: number; trackName: string }[]; rendered: number; cached: number };
    };
    expect(res.error).toBeUndefined();
    expect(res.data).toMatchObject({ rendered: 1, cached: 0, tracks: [{ trackIndex: 0, trackName: 'Kick' }] });
  });

  it("draws a render's waveform from the WAV it wrote, clipping counted", async () => {
    // The render writes 1 s of 16-bit stereo at 1 kHz: a quiet first half, then a full-scale square
    const bridge = await startBridge(`
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local frames = {}
        for i = 0, 999 do
          local v = i < 500 and 3277 or (i % 2 == 0 and 32767 or -32767)
          frames[#frames + 1] = string.pack("<i2i2", v, -v)
        end
        local data = table.concat(frames)
        local fmt = string.pack("<I2I2I4I4I2I2", 1, 2, 1000, 4000, 4, 16)
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF", string.pack("<I4", 4 + 8 + #fmt + 8 + #data), "WAVE", "fmt ", string.pack("<I4", #fmt), fmt,
          "data", string.pack("<I4", #data), data)
        f:close()
      end
    `);
    const res = (await bridge.send('render_track_to_wav', { trackIndex: 0, startTime: 2, endTime: 3, commandId: 'abc' })) as {
      success: boolean;
      data?: Record<string, unknown>;
    };
    expect(res.success).toBe(true);
    expect(res.data).not.toHaveProperty('hi'); // the agent's answer stays as it was

    const r = (await bridge.status()).recent[0].r as { hi: number[]; lo: number[]; peakDb: number; clipped: number; durationSeconds: number };
    expect(r.durationSeconds).toBe(1);
    expect(r.hi).toHaveLength(120);
    expect(r.hi[10]).toBeCloseTo(0.1, 2);
    expect(r.lo[10]).toBeCloseTo(-0.1, 2);
    expect(r.hi[100]).toBe(1);
    expect(r.lo[100]).toBe(-1);
    expect(r.peakDb).toBe(0);
    expect(r.clipped).toBe(1000); // 500 frames × 2 channels at full scale
  });

  it('draws a waveform per track of a multi-track render, from the files the bridge keeps', async () => {
    // The render writes 1 s of 16-bit mono at 1 kHz at a tenth of full scale
    const bridge = await startBridge(`
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local frames = {}
        for i = 0, 999 do frames[#frames + 1] = string.pack("<i2", i % 2 == 0 and 3277 or -3277) end
        local data = table.concat(frames)
        local fmt = string.pack("<I2I2I4I4I2I2", 1, 1, 1000, 2000, 2, 16)
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF", string.pack("<I4", 4 + 8 + #fmt + 8 + #data), "WAVE", "fmt ", string.pack("<I4", #fmt), fmt,
          "data", string.pack("<I4", #data), data)
        f:close()
      end
    `);
    const render = (commandId: string) =>
      bridge.send('render_tracks_to_wav', { trackIndices: '[0]', startTime: 2, endTime: 3, commandId }) as Promise<{ success: boolean; data?: Record<string, unknown> }>;
    const res = await render('abc');
    expect(res.success).toBe(true);
    expect(JSON.stringify(res.data)).not.toContain('"hi"'); // the agent's answer stays as it was

    const r = (await bridge.status()).recent[0].r as {
      durationSeconds: number; rendered: number; cached: number; tracks: Array<{ name: string; hi: number[]; lo: number[]; peakDb: number; clipped: number }>;
    };
    expect(r).toMatchObject({ durationSeconds: 1, start: 2, rendered: 1, cached: 0 });
    expect(r).not.toHaveProperty('approx');
    expect(r.tracks).toHaveLength(1);
    expect(r.tracks[0].name).toBe('Kick');
    expect(r.tracks[0].hi).toHaveLength(60);
    expect(r.tracks[0].hi[10]).toBeCloseTo(0.1, 2);
    expect(r.tracks[0].lo[10]).toBeCloseTo(-0.1, 2);
    expect(r.tracks[0].clipped).toBe(0);

    // Rendering the same range again reuses the file, and still draws it
    await render('abd');
    expect((await bridge.status()).recent[0].r).toMatchObject({ rendered: 0, cached: 1, tracks: [{ name: 'Kick' }] });
  });

  it('counts clipping on a long render from a sample and says so', async () => {
    // 400k frames of full-scale mono is past the sample cap, so every other frame is read and the count doubled
    const bridge = await startBridge(`
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local data = string.rep(string.pack("<i2", 32767), 400000)
        local fmt = string.pack("<I2I2I4I4I2I2", 1, 1, 44100, 88200, 2, 16)
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF", string.pack("<I4", 4 + 8 + #fmt + 8 + #data), "WAVE", "fmt ", string.pack("<I4", #fmt), fmt,
          "data", string.pack("<I4", #data), data)
        f:close()
      end
    `);
    const res = await bridge.send('render_tracks_to_wav', { trackIndices: '[0]', startTime: 0, endTime: 9, commandId: 'abc' });
    expect(res.success).toBe(true);
    const r = (await bridge.status()).recent[0].r as { approx: number; tracks: Array<{ clipped: number }> };
    expect(r.approx).toBe(1);
    expect(r.tracks[0].clipped).toBe(400000);
  });

  it('keeps no waveforms when the rendered files cannot be read', async () => {
    const bridge = await startBridge(`
      local render = {}
      api.GetTempPath = function() return "/tmp/" end
      api.GetSetProjectInfo_String = function(_, k, v, set) if set then render[k] = v end return true, render[k] or "" end
      api.Main_OnCommand = function(id)
        if id ~= 42230 then return end
        local f = io.open(render.RENDER_FILE .. render.RENDER_PATTERN .. ".wav", "wb")
        f:write("RIFF"); f:close()
      end
    `);
    const res = await bridge.send('render_tracks_to_wav', { trackIndices: '[0]', startTime: 0, endTime: 5, commandId: 'abc' });
    expect(res.success).toBe(true);
    expect((await bridge.status()).recent[0].r).toBeUndefined();
  });
});

const MIDI_ITEM = `
  -- One 4-bar MIDI item at 0 s, 120 BPM (2 beats per second), 960 PPQ
  local item, take = {}, {}
  notes = { { 0, 960, 36, 100 }, { 1920, 2880, 38, 90 } }
  api.CountTrackMediaItems = function() return 1 end
  api.GetTrackMediaItem = function() return item end
  api.GetActiveTake = function() return take end
  api.TakeIsMIDI = function() return true end
  api.GetMediaItemInfo_Value = function(_, k) return k == "D_LENGTH" and 8 or 0 end
  api.TimeMap2_timeToQN = function(_, t) return t * 2 end
  api.TimeMap2_QNToTime = function(_, q) return q / 2 end
  api.TimeMap_GetTimeSigAtTime = function() return 4, 4, 120 end
  api.MIDI_GetProjTimeFromPPQPos = function(_, ppq) return ppq / 1920 end
  api.MIDI_GetPPQPosFromProjTime = function(_, t) return t * 1920 end
  api.MIDI_CountEvts = function() return true, #notes, 0, 0 end
  api.MIDI_GetNote = function(_, i) local n = notes[i + 1] return true, false, false, n[1], n[2], 0, n[3], n[4] end
  api.MIDI_InsertNote = function(_, _, _, s, e, _, p, v) notes[#notes + 1] = { s, e, p, v } end
  api.MIDI_SetNote = function(_, i, _, _, s, e, _, p, v) local n = notes[i + 1] n[1], n[2], n[3], n[4] = s or n[1], e or n[2], p or n[3], v or n[4] end
  api.MIDI_DeleteNote = function(_, i) table.remove(notes, i + 1) end
  api.MIDI_Sort = function() table.sort(notes, function(a, b) return a[1] < b[1] end) end
`;

const VOLUME_ENVELOPE = `
  -- A volume envelope with 0 dB at 1 s and -6 dB at 3 s
  local env = {}
  pts = { { 1, 1, 0 }, { 3, 0.5, 0 } }
  api.CountTrackEnvelopes = function() return 1 end
  api.GetTrackEnvelope = function() return env end
  api.GetEnvelopeName = function() return true, "Volume" end
  api.GetEnvelopeScalingMode = function() return 0 end
  api.ScaleFromEnvelopeMode = function(_, v) return v end
  api.CountEnvelopePoints = function() return #pts end
  api.GetEnvelopePoint = function(_, i) local p = pts[i + 1] return true, p[1], p[2], p[3], 0, false end
  api.InsertEnvelopePoint = function(_, t, v, s) pts[#pts + 1] = { t, v, s } end
  api.Envelope_SortPoints = function() table.sort(pts, function(a, b) return a[1] < b[1] end) end
  -- The envelope lib's calls (-1 = the envelope itself)
  api.CountEnvelopePointsEx = function(e) return api.CountEnvelopePoints(e) end
  api.GetEnvelopePointEx = function(e, _, i) return api.GetEnvelopePoint(e, i) end
  api.InsertEnvelopePointEx = function(e, _, t, v, s) return api.InsertEnvelopePoint(e, t, v, s) end
  api.Envelope_SortPointsEx = function(e) return api.Envelope_SortPoints(e) end
`;

// The volume envelope above with one chorus automation item (pool 7, -1 dB) that pooled copies share
const POOLED_ENVELOPE = `${VOLUME_ENVELOPE}
  ais = { { pool = 7, pos = 10, len = 4 } }
  pool_pts = { [7] = { { 0, 0.891, 0 }, { 4, 0.891, 0 } } }
  local KEY = { D_POOL_ID = "pool", D_POSITION = "pos", D_LENGTH = "len" }
  api.CountAutomationItems = function() return #ais end
  api.GetSetAutomationItemInfo = function(_, i, parm, v, set)
    local a = ais[i + 1]
    if set then a[KEY[parm] or parm] = v end
    return a[KEY[parm] or parm] or 0
  end
  api.GetSetAutomationItemInfo_String = function(_, i, parm) return true, ais[i + 1].pool == 7 and "Vox Chorus" or "" end
  api.InsertAutomationItem = function(_, pool, pos, len)
    ais[#ais + 1] = { pool = pool, pos = pos, len = len }
    return #ais - 1
  end
  local function item_pts(ai) return pool_pts[ais[(ai & ~0x10000000) + 1].pool] or {} end
  local plain_count, plain_get = api.CountEnvelopePointsEx, api.GetEnvelopePointEx
  api.CountEnvelopePointsEx = function(e, ai) if ai < 0 then return plain_count(e, ai) end return #item_pts(ai) end
  api.GetEnvelopePointEx = function(e, ai, i)
    if ai < 0 then return plain_get(e, ai, i) end
    local p = item_pts(ai)[i + 1]
    return true, ais[(ai & ~0x10000000) + 1].pos + p[1], p[2], p[3], 0, false
  end
`;

describe('edit views in the log', () => {
  it('shows a record change per track with the input, monitoring and mode before it', async () => {
    const bridge = await startBridge(`
      api.GetNumAudioInputs = function() return 8 end
      api.GetInputChannelName = function(i) return "Input " .. (i + 1) end
      api.GetNumMIDIInputs = function() return 0 end
      api.GetMIDIInputName = function() return false, "" end
      api.tracks[1].vals.I_RECINPUT = 0
    `);
    const res = await bridge.send('set_track_record', {
      tracks: JSON.stringify([{ track: 'Kick', arm: true, input: { kind: 'audio', channel: 3, stereo: true }, monitor: 'auto' }]),
    });
    expect(res.success).toBe(true);
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({
      mode: 'normal',
      rows: [['Kick', 1, 'In 3/4', 'auto', 'input']],
      was: { rows: [['Kick', 0, 'In 1 · Input 1', 'off', 'input']] },
    });
  });

  it('says how many armed tracks the record view leaves out, also between 33 and 64', async () => {
    const bridge = await startBridge(`
      api.GetNumAudioInputs = function() return 8 end
      api.GetInputChannelName = function(i) return "Input " .. (i + 1) end
      api.GetNumMIDIInputs = function() return 0 end
      api.GetMIDIInputName = function() return false, "" end
      api.tracks[1].vals.I_RECARM = 1
      for i = 2, 40 do
        api.tracks[i] = { name = "T" .. i, guid = string.format("{T%d}", i), vals = { I_RECARM = 1 }, fx = {}, sends = {}, chunk = "<TRACK>" }
      end
    `);
    expect((await bridge.send('get_record_setup', {})).success).toBe(true);
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({ more: 8 });
    expect((r as { rows: unknown[] }).rows).toHaveLength(32);
  });

  it('shows the lanes of a track with what played before a lane switch', async () => {
    const bridge = await startBridge(`
      local tr = api.tracks[1]
      tr.vals.I_FREEMODE = 2
      tr.vals.I_NUMFIXEDLANES = 2
      tr.vals["C_LANEPLAYS:0"] = 1
      local function item(pos, lane, name)
        local it = { vals = { D_POSITION = pos, D_LENGTH = 4, I_FIXEDLANE = lane }, takes = {}, active = 1 }
        it.takes[1] = { name = name, item = it }
        return it
      end
      tr.items = { item(0, 0, "Take 1"), item(0, 1, "Take 2") }
      local plain = api.GetSetMediaTrackInfo_String
      api.GetSetMediaTrackInfo_String = function(t, k, v, set)
        local n = k:match("^P_LANENAME:(%d+)")
        if not n then return plain(t, k, v, set) end
        t.lane_names = t.lane_names or {}
        if set then t.lane_names[n] = v end
        return true, t.lane_names[n] or ""
      end
    `);
    const res = await bridge.send('set_track_lanes', { track: 'Kick', play: '1' });
    expect(res.success).toBe(true);
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({
      t: 'Kick', fixed: 1,
      lanes: [['', 0], ['', 1]],
      items: [[0, 4, 0, 0], [0, 4, 1, 0]],
      was: { lanes: [['', 1], ['', 0]] },
      len: 4,
    });
  });

  it('shows a comp as a new lane built from parts of the takes', async () => {
    const bridge = await startBridge(`
      local tr = api.tracks[1]
      tr.vals.I_FREEMODE = 2
      tr.vals.I_NUMFIXEDLANES = 2
      tr.vals["C_LANEPLAYS:0"] = 1
      local function item(lane, name)
        local it = { vals = { D_POSITION = 0, D_LENGTH = 8, I_FIXEDLANE = lane }, takes = {}, active = 1 }
        it.takes[1] = { name = name, item = it }
        return it
      end
      tr.items = { item(0, "Take 1"), item(1, "Take 2") }
      api.GetItemStateChunk = function(it) return true, "<ITEM\\nNAME " .. ((it.takes[1] or {}).name or "") .. "\\n>" end
      api.SetItemStateChunk = function(it, chunk)
        it.takes = { { name = chunk:match("NAME ([^\\n]*)") or "", item = it, vals = { D_PLAYRATE = 1, D_STARTOFFS = 0 } } }
        it.active = 1
        return true
      end
      api.GetMediaItemTakeInfo_Value = function(tk, k) return (tk.vals or {})[k] or (k == "D_PLAYRATE" and 1 or 0) end
      api.SetMediaItemTakeInfo_Value = function(tk, k, v) tk.vals = tk.vals or {}; tk.vals[k] = v; return true end
      local plain = api.GetSetMediaTrackInfo_String
      api.GetSetMediaTrackInfo_String = function(t, k, v, set)
        local n = k:match("^P_LANENAME:(%d+)")
        if not n then return plain(t, k, v, set) end
        t.lane_names = t.lane_names or {}
        if set then t.lane_names[n] = v end
        return true, t.lane_names[n] or ""
      end
    `);
    const res = await bridge.send('comp_lanes', {
      track: 'Kick', crossfadeMs: 10, ranges: JSON.stringify([{ start: 0, end: 4, lane: 0 }, { start: 4, end: 8, lane: 1 }]),
    });
    expect(res).toMatchObject({ success: true });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({
      t: 'Kick', comp: 2,
      lanes: [['', 0], ['', 0], ['Comp', 1]],
      segs: [[0, 4, 0], [4, 8, 1]],
      items: [[0, 8, 0, 0], [0, 8, 1, 0], [0, 4.01, 2, 0], [4, 4, 2, 0]],
      was: { lanes: [['', 1], ['', 0]] },
    });
  });

  it('shows the record mode and punch range a mode change set', async () => {
    const bridge = await startBridge(`
      local toggles = {}
      api.GetToggleCommandState = function(id) return toggles[id] or 0 end
      api.Main_OnCommand = function(id) for k in pairs(toggles) do toggles[k] = 0 end; toggles[id] = 1 end
      local sel = { 0, 0 }
      api.GetSet_LoopTimeRange = function(set, _, s, e) if set then sel = { s, e } end; return sel[1], sel[2] end
    `);
    expect((await bridge.send('set_record_mode', { mode: 'time_selection', punchStart: 4, punchEnd: 12 })).success).toBe(true);
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({ mode: 'time_selection', punch: [4, 12], was: { mode: 'normal' } });
  });

  it('draws the first 32 lanes of a track and counts the rest', async () => {
    const bridge = await startBridge(`
      local tr = api.tracks[1]
      tr.vals.I_FREEMODE = 2
      tr.vals.I_NUMFIXEDLANES = 40
      tr.vals["C_LANEPLAYS:0"] = 1
      local function item(lane)
        local it = { vals = { D_POSITION = 0, D_LENGTH = 4, I_FIXEDLANE = lane }, takes = {}, active = 1 }
        it.takes[1] = { name = "Take", item = it }
        return it
      end
      tr.items = { item(0), item(35) }
    `);
    expect((await bridge.send('get_track_lanes', { track: 'Kick' })).success).toBe(true);
    const { r } = (await bridge.status()).recent[0];
    expect((r as { lanes: unknown[] }).lanes).toHaveLength(32);
    expect(r).toMatchObject({ more: 8, items: [[0, 4, 0, 0]] });
  });

  it('draws pooled automation items with their shared curve, the new one marked', async () => {
    const bridge = await startBridge(POOLED_ENVELOPE);
    await bridge.send('insert_automation_item', { trackIndex: 0, envelopeIndex: 0, position: 30, length: 4, poolId: 7 });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({
      env: 'Volume', unit: 'dB',
      ais: [[10, 4, 7, 'Vox Chorus'], [30, 4, 7, 'Vox Chorus']],
      pools: [[7, [[0, -1, 0], [4, -1, 0]]]],
      ai: 1,
      wasAis: [[10, 4, 7, 'Vox Chorus']],
    });
  });

  it('shows an automation mode change per track, from the old mode to the new one', async () => {
    const bridge = await startBridge('api.tracks[1].vals.I_AUTOMODE = 1');
    await bridge.send('set_automation_mode', { tracks: '[0]', mode: 'latch' });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({ rows: [{ t: 'Kick', at: 'read', bt: 'latch' }] });
  });

  it('shows a global automation override change as a change, and an untouched one as no change', async () => {
    const bridge = await startBridge(`
      local override = -1
      api.GetGlobalAutomationOverride = function() return override end
      api.SetGlobalAutomationOverride = function(v) override = v end
    `);
    await bridge.send('set_automation_mode', { globalOverride: 'bypass' });
    const changed = (await bridge.status()).recent[0].r as { rows: { p: string; a: number; b: number; at: string; bt: string }[] };
    const row = changed.rows.find((x) => x.p === 'Global override');
    expect(row).toMatchObject({ at: 'none', bt: 'bypass' });
    expect(row?.a).not.toBe(row?.b);

    await bridge.send('set_automation_mode', { globalOverride: 'bypass' });
    const same = (await bridge.status()).recent[0].r as { rows: { p: string; a: number; b: number }[] };
    const again = same.rows.find((x) => x.p === 'Global override');
    expect(again?.a).toBe(again?.b);
  });

  it('render view in the log: one row per file with its levels, waveform slices and the targets', async () => {
    const setup = `
      api.project.strings.RENDER_FILE = "/out"
      api.project.strings.RENDER_PATTERN = "mix"
      api.project.info.RENDER_NORMALIZE = 1 | 64
      api.project.info.RENDER_NORMALIZE_TARGET = 10 ^ (-14 / 20)
      api.project.info.RENDER_BRICKWALL = 10 ^ (-1 / 20)
      local render = api.Main_OnCommand
      api.Main_OnCommand = function(id, flag)
        render(id, flag)
        if id == 42230 then for path in pairs(api.rendered) do local f = io.open(path, "w"); f:write("RIFF"); f:close() end end
      end
      api.new_array = function() return {} end
      api.GetMediaSourceNumChannels = function() return 2 end
      api.PCM_Source_BuildPeaks = function() return 0 end
      api.PCM_Source_GetPeaks = function(src, rate, start, ch, n, extra, buf)
        for i = 0, n - 1 do
          for c = 1, ch do buf[i * ch + c] = 0.5; buf[n * ch + i * ch + c] = -0.25 end
        end
        return n
      end
    `;
    const bridge = await startBridge(setup, { '/out/.keep': '' });
    const res = await bridge.send('render_project', {});
    expect(res.error ?? 'ok').toBe('ok');
    const { r } = (await bridge.status()).recent[0];
    expect(r).toMatchObject({ fmt: 'wav', src: 'master', norm: 'lufs_i', nt: -14, lim: -1, tp: false });
    const row = (r as { groups: Array<{ v: string; f: unknown[][] }> }).groups[0].f[0];
    expect(row.slice(0, 5)).toEqual(['mix.wav', 12.5, -14, -1, -1.5]);
    expect((row[5] as number[]).length).toBe(60);
    expect((row[5] as number[])[0]).toBe(0.5);
    expect((row[6] as number[])[0]).toBe(-0.25);
  });

  it('render view in the log: peaks built only for the waveform are not left beside the rendered file', async () => {
    const setup = `
      api.project.strings.RENDER_FILE = "/out"
      api.project.strings.RENDER_PATTERN = "mix"
      local render = api.Main_OnCommand
      api.Main_OnCommand = function(id, flag)
        render(id, flag)
        if id == 42230 then for path in pairs(api.rendered) do local f = io.open(path, "w"); f:write("RIFF"); f:close() end end
      end
      api.new_array = function() return {} end
      api.GetMediaSourceNumChannels = function() return 2 end
      local create = api.PCM_Source_CreateFromFile
      api.PCM_Source_CreateFromFile = function(path) peaks_for = path; return create and create(path) or { path = path } end
      api.GetPeakFileName = function(path) return path .. ".reapeaks" end
      api.PCM_Source_BuildPeaks = function(_, mode)
        if mode == 2 then local f = io.open(peaks_for .. ".reapeaks", "w"); f:write("RPKN"); f:close() end
        return mode == 0 and 1 or 0
      end
      api.PCM_Source_GetPeaks = function(src, rate, start, ch, n, extra, buf)
        for i = 0, n * ch * 2 do buf[i] = 0.5 end
        return n
      end
    `;
    const bridge = await startBridge(setup, { '/out/.keep': '' });
    expect((await bridge.send('render_project', {})).error ?? 'ok').toBe('ok');
    const row = ((await bridge.status()).recent[0].r as { groups: Array<{ f: unknown[][] }> }).groups[0].f[0];
    expect((row[5] as number[]).length).toBe(60);
    expect(await bridge.eval('(function() local f = io.open("/out/mix.wav.reapeaks", "rb"); if f then f:close() end; return f ~= nil end)()')).toBe(false);
  });

  it('render view in the log: once waveforms took a second, the remaining files are listed without one', async () => {
    const setup = `
      api.project.strings.RENDER_FILE = "/out"
      api.project.strings.RENDER_PATTERN = "song"
      local render = api.Main_OnCommand
      api.Main_OnCommand = function(id, flag)
        render(id, flag)
        if id == 42230 then for path in pairs(api.rendered) do local f = io.open(path, "w"); f:write("RIFF"); f:close() end end
      end
      fake_now = 0
      api.time_precise = function() return fake_now end
      api.new_array = function() return {} end
      api.GetMediaSourceNumChannels = function() return 2 end
      -- Each waveform takes 0.6 s of the main thread
      api.PCM_Source_BuildPeaks = function(_, mode) if mode == 2 then fake_now = fake_now + 0.6 end return mode == 0 and 1 or 0 end
      api.PCM_Source_GetPeaks = function(src, rate, start, ch, n, extra, buf)
        for i = 0, n * ch * 2 do buf[i] = 0.5 end
        return n
      end
      api.tracks[2] = { name = "Vocals", guid = "{v}", vals = {}, fx = {}, sends = {}, chunk = "" }
    `;
    const bridge = await startBridge(setup, { '/out/.keep': '' });
    const res = await bridge.send('render_versions', { versions: JSON.stringify([{ name: 'A' }, { name: 'B', mute: ['Vocals'] }, { name: 'C', mute: ['Vocals'] }]) });
    expect(res.error ?? 'ok').toBe('ok');
    const groups = ((await bridge.status()).recent[0].r as { groups: Array<{ f: unknown[][] }> }).groups;
    expect(groups.map((g) => (g.f[0][5] as number[]).length)).toEqual([60, 60, 0]);
  });

  it('render view in the log: versions are grouped, each with its muted tracks', async () => {
    const setup = `
      api.tracks[2] = { name = "Vocals", guid = "{v}", vals = {}, fx = {}, sends = {}, chunk = "" }
      api.project.strings.RENDER_FILE = "/out"
      api.project.strings.RENDER_PATTERN = "song"
      local render = api.Main_OnCommand
      api.Main_OnCommand = function(id, flag)
        render(id, flag)
        if id == 42230 then for path in pairs(api.rendered) do local f = io.open(path, "w"); f:write("RIFF"); f:close() end end
      end
    `;
    const bridge = await startBridge(setup, { '/out/.keep': '' });
    const res = await bridge.send('render_versions', { versions: JSON.stringify([{ name: 'Full' }, { name: 'Instrumental', mute: ['Vocals'] }]) });
    expect(res.error ?? 'ok').toBe('ok');
    const { r } = (await bridge.status()).recent[0];
    const groups = (r as { groups: Array<{ v: string; m: string[]; f: unknown[][] }> }).groups;
    expect(groups.map((g) => [g.v, g.m, g.f[0][0]])).toEqual([
      ['Full', [], 'song-Full.wav'],
      ['Instrumental', ['Vocals'], 'song-Instrumental.wav'],
    ]);
  });

  it('shows a track change as before and after, in dB', async () => {
    const bridge = await startBridge('api.tracks[1].vals.D_VOL = 1');
    await bridge.send('set_track_property', { trackIndex: 0, property: 'volume', value: -6 });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toEqual({ rows: [{ t: 'Kick', p: 'volume', s: 'db', a: 0, b: -6 }] });
  });

  it('shows an FX parameter change with the plugin’s own readout', async () => {
    const bridge = await startBridge(`
      api.tracks[1].fx[1] = { name = "ReaEQ", guid = "{eq}", params = { [0] = 0.5 } }
      api.TrackFX_GetParamName = function() return true, "Gain" end
      api.TrackFX_GetParamNormalized = function(tr, fx, p) return tr.fx[fx + 1].params[p] end
      api.TrackFX_GetFormattedParamValue = function(tr, fx, p) return true, string.format("%+.1f dB", (tr.fx[fx + 1].params[p] - 0.5) * 24) end
    `);
    await bridge.send('set_fx_parameter', { trackIndex: 0, fxIndex: 0, paramIndex: 0, value: 0.75 });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toEqual({ rows: [{ t: 'Kick · ReaEQ', p: 'Gain', s: 'norm', a: 0.5, b: 0.75, at: '+0.0 dB', bt: '+6.0 dB' }] });
  });

  it('shows the automation around an inserted point, with the curve it replaced', async () => {
    const bridge = await startBridge(VOLUME_ENVELOPE);
    await bridge.send('insert_envelope_point', { trackIndex: 0, envelopeIndex: 0, time: 2, value: 0.25 });
    const { r } = (await bridge.status()).recent[0];
    expect(r).toEqual({
      env: 'Volume', unit: 'dB', from: 1, to: 3, count: 3,
      pts: [[1, 0, 0], [2, -12.04, 0], [3, -6.02, 0]],
      was: [[1, 0, 0], [3, -6.02, 0]],
    });
  });

  it('marks the notes a MIDI edit added and lists the ones it removed', async () => {
    const bridge = await startBridge(MIDI_ITEM);
    await bridge.send('insert_midi_note', { trackIndex: 0, itemIndex: 0, pitch: 42, velocity: 80, startPosition: 1, duration: 0.5 });
    let r = (await bridge.status()).recent[0].r;
    expect(r).toEqual({
      total: 3, beats: 16, ts: [4, 4], more: 0, gone: [],
      notes: [[36, 0, 1, 100, 0], [42, 1, 0.5, 80, 1], [38, 2, 1, 90, 0]],
    });

    await bridge.send('delete_midi_note', { trackIndex: 0, itemIndex: 0, noteIndex: 0 });
    r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({ total: 2, gone: [[36, 0, 1, 100]] });
  });

  it('every note and CC edit is its own undo point, not merged into the previous MIDI one', async () => {
    const bridge = await startBridge(`${MIDI_ITEM}
      ccs = { { 0, 0xB0, 0, 7, 100 } }
      api.MIDI_CountEvts = function() return true, #notes, #ccs, 0 end
      api.MIDI_GetCC = function(_, i) local c = ccs[i + 1] if not c then return false end return true, false, false, c[1], c[2], c[3], c[4], c[5] end
      api.MIDI_InsertCC = function(_, _, _, ppq, chanmsg, chan, msg2, msg3) ccs[#ccs + 1] = { ppq, chanmsg, chan, msg2, msg3 } return true end
      api.MIDI_DeleteCC = function(_, i) table.remove(ccs, i + 1) return true end
    `);
    const edits: [string, Record<string, unknown>][] = [
      ['insert_midi_note', { pitch: 42, velocity: 80, startPosition: 1, duration: 0.5 }],
      ['insert_midi_notes', { notes: JSON.stringify([{ pitch: 43, velocity: 80, startPosition: 2, duration: 0.5 }]) }],
      ['edit_midi_note', { noteIndex: 0, velocity: 90 }],
      ['edit_midi_notes', { edits: JSON.stringify([{ noteIndex: 1, velocity: 70 }]) }],
      ['delete_midi_note', { noteIndex: 0 }],
      ['insert_midi_cc', { ccNumber: 1, value: 64, position: 1 }],
      ['delete_midi_cc', { ccIndex: 0 }],
    ];
    for (const [type, params] of edits) {
      const before = Number(await bridge.eval('#reaper.undo'));
      const res = await bridge.send(type, { trackIndex: 0, itemIndex: 0, ...params });
      expect(res.error ?? 'ok', type).toBe('ok');
      expect(Number(await bridge.eval('#reaper.undo')), type).toBe(before + 1);
    }
  });

  it('shows a quantize as the notes before and after, through the MIDI library', async () => {
    const bridge = await startBridge(`${MIDI_ITEM}
      notes[2][1] = 1950 -- a late snare
      api.MIDI_GetProjQNFromPPQPos = function(_, ppq) return ppq / 960 end
      api.MIDI_GetPPQPosFromProjQN = function(_, qn) return qn * 960 end
    `);
    await bridge.send('quantize_midi', { trackIndex: 0, itemIndex: 0, grid: 1 });
    const { r, ok } = (await bridge.status()).recent[0];
    expect(ok).toBe(true);
    expect(r).toMatchObject({
      total: 2,
      notes: [[36, 0, 1, 100, 0], [38, 2, 0.969, 90, 1]],
      gone: [[38, 2.031, 0.969, 90]],
    });
  });

  it('summarises a MIDI analysis per pitch', async () => {
    const bridge = await startBridge(MIDI_ITEM);
    await bridge.send('analyze_midi', { trackIndex: 0, itemIndex: 0 });
    const r = (await bridge.status()).recent[0].r as { total: number; pitches: number[][] };
    expect(r.total).toBe(2);
    expect(r.pitches.map((p) => p.slice(0, 4))).toEqual([[36, 1, 100, 100], [38, 1, 90, 90]]);
  });

  it('keeps the first 256 notes of a large item and counts the rest', async () => {
    const bridge = await startBridge(`${MIDI_ITEM}
      notes = {}
      for i = 0, 299 do notes[#notes + 1] = { i * 240, i * 240 + 120, 60, 100 } end
    `);
    await bridge.send('get_midi_notes', { trackIndex: 0, itemIndex: 0 });
    const r = (await bridge.status()).recent[0].r as { notes: unknown[]; more: number; total: number };
    expect(r.notes).toHaveLength(256);
    expect(r).toMatchObject({ total: 300, more: 44 });
  });

  it('shows markers and regions on the timeline, with what was there before', async () => {
    const bridge = await startBridge(`
      api.AddProjectMarker2 = function(_, rgn, pos, rend, name, _, color)
        local num = #api.project.markers + 1
        table.insert(api.project.markers, { rgn = rgn, pos = pos, rend = rend, name = name, num = num, color = color or 0 })
        return num
      end
    `);
    await bridge.send('add_region', { start: 0, end: 16, name: 'Verse' });
    await bridge.send('add_marker', { position: 8, name: 'Drop' });
    const r = (await bridge.status()).recent[0].r as Record<string, unknown>;
    expect(r).toMatchObject({
      regions: [[0, 16, 'Verse', '', 1]],
      markers: [[8, 'Drop', '', 2]],
      tempo: [[0, 120, 4, 4, 0]],
      len: 16,
      was: { regions: [[0, 16, 'Verse', '', 1]], markers: [] },
    });
  });

  it('draws the mixer from a track listing: folders, levels and states', async () => {
    const bridge = await startBridge(`
      api.tracks[1].vals.I_FOLDERDEPTH = 1
      api.tracks[1].vals.D_VOL = 1
      api.tracks[2] = { name = "Snare", guid = "{s}", vals = { D_VOL = 0.5, B_MUTE = 1, I_FOLDERDEPTH = -1 }, fx = {}, sends = {}, chunk = "" }
    `);
    await bridge.send('list_tracks');
    const r = (await bridge.status()).recent[0].r as { tracks: unknown[]; total: number };
    expect(r.total).toBe(2);
    expect(r.tracks).toEqual([
      ['Kick', 0, '', 0, 0, 'F'],
      ['Snare', 1, '', -6.02, 0, 'M'],
    ]);
  });

  it('lists a plan’s ops in order', async () => {
    const bridge = await startBridge('api.CF_Json_Parse = false');
    const ops = [
      { op: 'add_track', name: 'Bass', as: '$bass' },
      { op: 'add_fx', track: '$bass', fxName: 'ReaComp' },
    ];
    expect((await bridge.send('run_plan', { ops: JSON.stringify(ops), dryRun: true })).error).toBeUndefined();
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({ ops: [['add_track', 'Bass'], ['add_fx', '$bass · ReaComp']], total: 2, dryRun: true });
  });

  it('shows an FX chain before and after a bypass, and after a removal', async () => {
    const bridge = await startBridge(`
      api.tracks[1].fx = { { name = "ReaEQ", guid = "{eq111111}", params = {} }, { name = "ReaComp", guid = "{comp2222}", params = {} } }
      api.TrackFX_GetEnabled = function(tr, i) return tr.fx[i + 1].enabled ~= false end
    `);
    await bridge.send('set_fx_enabled', { trackIndex: 0, fxIndex: 1, enabled: 0 });
    let r = (await bridge.status()).recent[0].r;
    expect(r).toEqual({
      chains: [{
        t: 'Kick',
        fx: [['ReaEQ', '', 'eq111111', ''], ['ReaComp', 'B', 'comp2222', '']],
        was: [['ReaEQ', '', 'eq111111', ''], ['ReaComp', '', 'comp2222', '']],
      }],
    });

    await bridge.send('remove_fx', { trackIndex: 0, fxIndex: 0 });
    r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({ chains: [{ fx: [['ReaComp', 'B', 'comp2222', '']], was: [['ReaEQ', '', 'eq111111', ''], ['ReaComp', 'B', 'comp2222', '']] }] });
  });

  it('shows the FX chain a track listing reads, without a before', async () => {
    const bridge = await startBridge('api.tracks[1].fx = { { name = "ReaEQ", guid = "{eq111111}", params = {} } }');
    await bridge.send('get_track_properties', { trackIndex: 0 });
    expect((await bridge.status()).recent[0].r).toEqual({ chains: [{ t: 'Kick', fx: [['ReaEQ', '', 'eq111111', '']] }] });
  });

  it('draws a moved item on its track lane, with where it was', async () => {
    const bridge = await startBridge(`
      api.tracks[1].items = { { vals = { D_POSITION = 2, D_LENGTH = 4, D_FADEINLEN = 0.5 }, takes = {} } }
    `);
    await bridge.send('move_media_item', { trackIndex: 0, itemIndex: 0, newPosition: 10 });
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({
      lanes: [{ t: 'Kick', items: [[10, 4, 0.5, 0, 0, 0]], was: [[2, 4, 0.5, 0, 0, 0]] }],
      len: 14,
    });
  });

  describe('item and take gain', () => {
    // item gain +20 dB (10x) and take gain +20 dB: the item plays +40 dB
    const GAINY = `
      local it = { vals = { D_POSITION = 0, D_LENGTH = 5, D_VOL = 10 }, takes = {}, active = 1 }
      it.takes[1] = { name = "talk.wav", item = it, vals = { D_VOL = 10 }, sm = {}, fx = {} }
      api.tracks[1].items = { it }
    `;
    type Props = { volume: number; takeVolume: number; takePolarityInverted: boolean; totalGainDb: number; takeCount: number };

    it('reports the take gain next to the item gain, and what the item plays in total', async () => {
      const bridge = await startBridge(GAINY);
      const res = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect(res.success).toBe(true);
      expect((res as unknown as { data: Props }).data).toMatchObject({
        volume: 20, takeVolume: 20, takePolarityInverted: false, totalGainDb: 40, takeCount: 1,
      });
      const list = await bridge.send('list_media_items', { trackIndex: 0 });
      expect((list as unknown as { data: { items: Props[] } }).data.items[0]).toMatchObject({ volume: 20, takeVolume: 20, totalGainDb: 40 });
    });

    it('sets the take gain without touching the item gain', async () => {
      const bridge = await startBridge(GAINY);
      expect((await bridge.send('set_media_item_properties', { trackIndex: 0, itemIndex: 0, takeVolume: 0 })).success).toBe(true);
      const res = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect((res as unknown as { data: Props }).data).toMatchObject({ volume: 20, takeVolume: 0, totalGainDb: 20 });
    });

    it('keeps a flipped polarity when only the level changes, and flips it on request', async () => {
      const bridge = await startBridge(GAINY);
      await bridge.send('set_media_item_properties', { trackIndex: 0, itemIndex: 0, takePolarityInverted: 1 });
      await bridge.send('set_media_item_properties', { trackIndex: 0, itemIndex: 0, takeVolume: -6 });
      let res = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect((res as unknown as { data: Props }).data).toMatchObject({ takeVolume: -6, takePolarityInverted: true });
      await bridge.send('set_media_item_properties', { trackIndex: 0, itemIndex: 0, takePolarityInverted: 0 });
      res = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect((res as unknown as { data: Props }).data).toMatchObject({ takeVolume: -6, takePolarityInverted: false });
    });

    it('refuses an out-of-range take gain and changes nothing, even next to a valid field', async () => {
      const bridge = await startBridge(GAINY);
      const res = await bridge.send('set_media_item_properties', { trackIndex: 0, itemIndex: 0, takeVolume: 200, volume: -3 });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/takeVolume must be between/);
      const after = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect((after as unknown as { data: Props }).data).toMatchObject({ volume: 20, takeVolume: 20 });
    });

    it('batch: applies take gain to good items and reports the bad one', async () => {
      const bridge = await startBridge(GAINY);
      const res = await bridge.send('set_media_items_properties', {
        items: JSON.stringify([
          { trackIndex: 0, itemIndex: 0, takeVolume: -10 },
          { trackIndex: 0, itemIndex: 0, takePan: 5 },
        ]),
      });
      expect(res.success).toBe(true);
      expect((res as unknown as { data: { edited: number; errors: string[] } }).data).toMatchObject({ edited: 1 });
      expect((res as unknown as { data: { errors: string[] } }).data.errors[0]).toMatch(/takePan must be between/);
      const after = await bridge.send('get_media_item_properties', { trackIndex: 0, itemIndex: 0 });
      expect((after as unknown as { data: Props }).data).toMatchObject({ takeVolume: -10, totalGainDb: 10 });
    });
  });

  it('lists a track’s sends before and after one is added', async () => {
    const bridge = await startBridge(`
      api.tracks[2] = { name = "Verb", guid = "{verb}", vals = {}, fx = {}, sends = {}, chunk = "" }
    `);
    await bridge.send('add_send', { from: 0, to: 'Verb', volume: -12 });
    const r = (await bridge.status()).recent[0].r;
    expect(r).toEqual({ t: 'Kick', routes: [['s', 'Verb', -12, 0, '']], was: [] });
  });

  it('marks the track a structure edit added, with the mixer before', async () => {
    const bridge = await startBridge();
    await bridge.send('add_track', { name: 'Bass' });
    const r = (await bridge.status()).recent[0].r as { tracks: unknown[][]; ids: string[]; was: { tracks: unknown[][]; ids: string[] } };
    expect(r.tracks.map((t) => t[0])).toEqual(['Kick', 'Bass']);
    expect(r.was.tracks.map((t) => t[0])).toEqual(['Kick']);
    expect(r.ids).toHaveLength(2);
    expect(r.ids).toContain(r.was.ids[0]);
  });

  it('shows the rows around a structure edit in a project too big to draw whole', async () => {
    const bridge = await startBridge(`
      for i = 2, 100 do api.tracks[i] = { name = "T" .. i, guid = "{t" .. i .. "}", vals = {}, fx = {}, sends = {}, chunk = "" } end
    `);
    await bridge.send('add_track', { name: 'Scratch' });
    const r = (await bridge.status()).recent[0].r as { tracks: unknown[][]; ids: string[]; total: number; from: number; was: { tracks: unknown[][] } };
    expect(r.total).toBe(101);
    expect(r.tracks.at(-1)?.[0]).toBe('Scratch'); // the new last track is drawn…
    expect(r.from).toBeGreaterThan(0); // …because the window starts near it, not at the first track
    expect(r.tracks.length).toBe(r.was.tracks.length + 1);
  });

  it('draws a MIDI CC as a lane of held values, with the lane before an insert', async () => {
    const bridge = await startBridge(`${MIDI_ITEM}
      ccs = { { 0, 7, 100 }, { 1920, 7, 80 }, { 960, 1, 20 } }
      api.MIDI_CountEvts = function() return true, #notes, #ccs, 0 end
      api.MIDI_GetCC = function(_, i) local c = ccs[i + 1] return true, false, false, c[1], 176, 0, c[2], c[3] end
      api.MIDI_InsertCC = function(_, _, _, ppq, _, _, n, v) ccs[#ccs + 1] = { ppq, n, v } end
    `);
    await bridge.send('insert_midi_cc', { trackIndex: 0, itemIndex: 0, ccNumber: 7, value: 64, position: 3 });
    const r = (await bridge.status()).recent[0].r as { env: string; unit: string; pts: number[][]; was: number[][]; otherCcs: number };
    expect(r).toMatchObject({ env: 'CC 7 · Volume', unit: 'cc', beats: 1, otherCcs: 1 });
    expect(r.pts.map((p) => p[1])).toEqual([100, 80, 64]);
    expect(r.was.map((p) => p[1])).toEqual([100, 80]);
  });

  it('logs a sidecar tool’s result as that tool’s entry, with its result', async () => {
    const bridge = await startBridge();
    const r = { name: 'Mix', lufs: -9.8, sections: [[0, 10, -10.2]] };
    await bridge.send('_log_result', { command: 'analyze_track_offline', ms: 2400, ok: 1, p: '{"trackIndex":-1}', r: JSON.stringify(r) });
    const { recent, commands } = await bridge.status();
    expect(recent[0]).toMatchObject({ c: 'analyze_track_offline', ms: 2400, ok: true, p: '{"trackIndex":-1}', r });
    expect(commands).toBe(1);
  });

  it('shows the time selection and edit cursor with where they were', async () => {
    const bridge = await startBridge();
    await bridge.send('set_time_selection', { start: 4, end: 12 });
    await bridge.send('set_time_selection', { start: 8, end: 16 });
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({ sel: [8, 16], wasSel: [4, 12], cur: 0, len: 16 });
  });
});

describe('arrangement view in the log', () => {
  const SONG = `
    api.tracks[1].items = { { vals = { D_POSITION = 2, D_LENGTH = 4 }, takes = {} }, { vals = { D_POSITION = 10, D_LENGTH = 2 }, takes = {} } }
    api.DeleteTrackMediaItem = function(tr, it)
      for i, x in ipairs(tr.items) do if x == it then table.remove(tr.items, i) return true end end
    end
  `;

  it('arrangement view in the log: insert time shows the opened span and the items before and after', async () => {
    const bridge = await startBridge(SONG);
    const res = await bridge.send('insert_time', { position: 8, length: 4 });
    expect(res.success).toBe(true);
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({
      op: 'insert', span: [8, 12],
      lanes: [{ t: 'Kick', items: [[2, 4, 0, 0, 0, 0], [14, 2, 0, 0, 0, 0]], was: [[2, 4, 0, 0, 0, 0], [10, 2, 0, 0, 0, 0]] }],
      len: 16,
    });
    expect(r).toHaveProperty('was');
  });

  it('arrangement view in the log: remove time shows the cut span, with the items it deleted as before', async () => {
    const bridge = await startBridge(SONG);
    expect((await bridge.send('remove_time', { start: 1, end: 7 })).success).toBe(true);
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({
      op: 'remove', span: [1, 7],
      lanes: [{ t: 'Kick', items: [[4, 2, 0, 0, 0, 0]], was: [[2, 4, 0, 0, 0, 0], [10, 2, 0, 0, 0, 0]] }],
    });
  });

  it('arrangement view in the log: processing items on six tracks draws four lanes and counts the other two', async () => {
    const bridge = await startBridge(`
      for t = 1, 6 do
        api.tracks[t] = api.tracks[t] or { name = "T" .. t, guid = "{T" .. t .. "}", vals = {}, fx = {}, sends = {}, chunk = "" }
        api.tracks[t].items = { { vals = { D_POSITION = t, D_LENGTH = 1 }, takes = {} } }
      end
      api.Main_OnCommand = function() end
      local function all() local l = {} for _, tr in ipairs(api.tracks) do for _, it in ipairs(tr.items or {}) do l[#l + 1] = it end end return l end
      api.CountMediaItems = function() return #all() end
      api.GetMediaItem = function(_, i) return all()[i + 1] end
      api.IsMediaItemSelected = function(it) return it.selected == true end
      api.SetMediaItemSelected = function(it, on) it.selected = on end
      api.SelectAllMediaItems = function(_, on) for _, it in ipairs(all()) do it.selected = on end end
      api.ValidatePtr2 = api.ValidatePtr2 or function() return true end
      api.GetMediaItem_Track = function(it)
        for _, tr in ipairs(api.tracks) do for _, x in ipairs(tr.items or {}) do if x == it then return tr end end end
      end
    `);
    const items = [0, 1, 2, 3, 4, 5].map((t) => ({ trackIndex: t, itemIndex: 0 }));
    const res = await bridge.send('process_items', { operation: 'glue', items: JSON.stringify(items) });
    expect(res.success, res.error).toBe(true);
    const r = (await bridge.status()).recent[0].r;
    expect(r).toMatchObject({ moreTracks: 2 });
    expect(r?.lanes).toHaveLength(4);
  });

  it('selection view in the log: a lane per track with selected items, which ones are selected now and were before', async () => {
    const bridge = await startBridge(`
      for t = 1, 2 do
        api.tracks[t] = api.tracks[t] or { name = "T" .. t, guid = "{T" .. t .. "}", vals = {}, fx = {}, sends = {}, chunk = "" }
        api.tracks[t].items = {}
        for i = 1, 3 do api.tracks[t].items[i] = { vals = { D_POSITION = i * 10, D_LENGTH = 5 }, takes = {} } end
      end
      api.tracks[1].items[3].selected = true
      api.tracks[2].items[1].selected = true
    `);
    const pick = [{ trackIndex: 0, itemIndex: 0 }, { trackIndex: 0, itemIndex: 1 }];
    const res = await bridge.send('set_selected_items', { items: JSON.stringify(pick), mode: 'replace' });
    expect(res.success, res.error).toBe(true);
    const r = (await bridge.status()).recent[0].r as { selected: number; wasSelected: number; lanes: Array<Record<string, unknown>> };
    expect(r).toMatchObject({ selected: 2, wasSelected: 2 });
    // The second track only appears for what it let go of
    expect(r.lanes).toHaveLength(2);
    expect(r.lanes[0]).toMatchObject({ picked: [0, 1], wasPicked: [2] });
    expect(r.lanes[0].items).toEqual([[10, 5, 0, 0, 0, 0], [20, 5, 0, 0, 0, 0], [30, 5, 0, 0, 0, 0]]);
    expect(r.lanes[1]).toMatchObject({ wasPicked: [0] });
    expect(r.lanes[1]).not.toHaveProperty('picked');
  });

  it('selection view in the log: adding keeps what was selected, and six tracks draw four lanes', async () => {
    const bridge = await startBridge(`
      for t = 1, 6 do
        api.tracks[t] = api.tracks[t] or { name = "T" .. t, guid = "{T" .. t .. "}", vals = {}, fx = {}, sends = {}, chunk = "" }
        api.tracks[t].items = { { vals = { D_POSITION = t, D_LENGTH = 1 }, takes = {} } }
      end
      api.tracks[1].items[1].selected = true
    `);
    const items = [1, 2, 3, 4, 5].map((t) => ({ trackIndex: t, itemIndex: 0 }));
    const res = await bridge.send('set_selected_items', { items: JSON.stringify(items), mode: 'add' });
    expect(res.success, res.error).toBe(true);
    const r = (await bridge.status()).recent[0].r as { selected: number; wasSelected: number; moreTracks: number; lanes: Array<Record<string, unknown>> };
    expect(r).toMatchObject({ selected: 6, wasSelected: 1, moreTracks: 2 });
    expect(r.lanes).toHaveLength(4);
    expect(r.lanes[0]).toMatchObject({ picked: [0], wasPicked: [0] });
  });

  it('selection view in the log: a refused selection keeps no view', async () => {
    const bridge = await startBridge();
    const res = await bridge.send('set_selected_items', { items: JSON.stringify([{ trackIndex: 0, itemIndex: 99 }]) });
    expect(res.success).toBe(false);
    expect((await bridge.status()).recent[0].r).toBeUndefined();
  });

  it('arrangement view in the log: a refused edit keeps no view', async () => {
    const bridge = await startBridge(SONG);
    const res = await bridge.send('remove_time', { start: 5, end: 1 });
    expect(res.success).toBe(false);
    expect(res.error).toContain('nothing changed');
    expect((await bridge.status()).recent[0].r).toBeUndefined();
  });
});

describe('bridge settings from the status page', () => {
  it('pause rejects agent commands but still answers internal ones', async () => {
    const bridge = await startBridge();
    await bridge.set('cfg_paused', '1');
    const res = await bridge.send('get_project_info', {}, A);
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/paused by user/i);
    expect((await bridge.send('_session', {}, A)).success).toBe(true);
    expect((await bridge.send('_bridge_diagnostics', {}, A)).success).toBe(true);
    expect((await bridge.send('_log_result', { command: 'detect_vocal_pitch' }, A)).success).toBe(true);
    // detect_key reads MIDI through an internal command; pause stops it like the audio path
    const key = await bridge.send('_midi_pitch_profile', { trackIndex: 0 }, A);
    expect(key.success).toBe(false);
    expect(key.error).toMatch(/paused by user/i);

    await bridge.set('cfg_paused', '0');
    expect((await bridge.send('get_project_info', {}, A)).success).toBe(true);
  });

  it('pause refuses internal pitch reads and writes', async () => {
    const bridge = await startBridge();
    await bridge.set('cfg_paused', '1');
    for (const type of ['_get_take_pitch', '_pitch_lane_read', '_set_take_pitch', '_pitch_lane_write', '_pitch_lane_apply', '_chord_grid', '_item_range']) {
      const res = await bridge.send(type, { trackIndex: 0, laneTrackIndex: 0, itemIndex: 0, points: '[]', notes: '[]' }, A);
      expect(res.success, type).toBe(false);
      expect(res.error, type).toMatch(/paused by user/i);
    }
  });

  it('read-only mode allows inspection and blocks edits', async () => {
    const bridge = await startBridge();
    await bridge.set('cfg_readonly', '1');
    expect((await bridge.send('list_tracks')).success).toBe(true);
    const edit = await bridge.send('set_track_property', { trackIndex: 0, property: 'mute', value: 1 });
    expect(edit.success).toBe(false);
    expect(edit.error).toMatch(/read-only mode/i);

    const { settings } = await bridge.status();
    expect(settings).toMatchObject({ readonly: true, paused: false });
  });

  it('read-only mode lets a measurement remove its meters, and leaves the track\'s own FX', async () => {
    const bridge = await startBridge(`
      api.tracks[1].fx = { { name = "ReaEQ", guid = "{eq}", params = {} }, { name = "JS: MCP LUFS Meter", guid = "{meter}", params = {} } }
    `);
    await bridge.set('cfg_readonly', '1');
    const cleanup = await bridge.send('remove_mcp_meters', { trackIndices: '[0]' });
    expect(cleanup.error).toBeUndefined();
    expect(await bridge.eval('#reaper.tracks[1].fx')).toBe(1);
    expect(await bridge.eval('reaper.tracks[1].fx[1].name')).toBe('ReaEQ');
    expect((await bridge.send('remove_fx', { trackIndex: 0, fxIndex: 0 })).error).toMatch(/read-only mode/i);
  });

  it('read-only mode allows internal pitch reads and refuses pitch writes', async () => {
    const bridge = await startBridge();
    await bridge.set('cfg_readonly', '1');
    expect((await bridge.send('_get_take_pitch', { trackIndex: 0 })).success).toBe(true);
    expect((await bridge.send('_session')).success).toBe(true);
    expect((await bridge.send('_bridge_diagnostics')).success).toBe(true);
    // The fake has no MIDI lane; a read that reaches the handler is enough to show it was not gated
    const lane = await bridge.send('_pitch_lane_read', { laneTrackIndex: 0 });
    expect(lane.error ?? '').not.toMatch(/read-only mode/i);

    for (const type of ['_set_take_pitch', '_pitch_lane_write', '_pitch_lane_apply', '_not_listed']) {
      const res = await bridge.send(type, { trackIndex: 0, laneTrackIndex: 0, itemIndex: 0, points: '[]', notes: '[]' });
      expect(res.success, type).toBe(false);
      expect(res.error, type).toMatch(/read-only mode/i);
    }
  });

  it('read-only mode lets a pitch lane dry run through, pause does not', async () => {
    const bridge = await startBridge();
    await bridge.set('cfg_readonly', '1');
    const preview = await bridge.send('_pitch_lane_apply', { laneTrackIndex: 0, dryRun: true });
    expect(preview.error ?? '').not.toMatch(/read-only mode/i);
    for (const dryRun of [false, 'true', 1]) {
      const res = await bridge.send('_pitch_lane_apply', { laneTrackIndex: 0, dryRun });
      expect(res.error, String(dryRun)).toMatch(/read-only mode/i);
    }

    await bridge.set('cfg_readonly', '0');
    await bridge.set('cfg_paused', '1');
    const paused = await bridge.send('_pitch_lane_apply', { laneTrackIndex: 0, dryRun: true }, A);
    expect(paused.success).toBe(false);
    expect(paused.error).toMatch(/paused by user/i);
  });

  it('read-only mode previews a plan and changes nothing, and still refuses to apply it', async () => {
    const bridge = await startBridge('api.CF_Json_Parse = false');
    const trackCount = async () => ((await bridge.send('list_tracks')).data as unknown[]).length;
    const before = await trackCount();
    const ops = JSON.stringify([{ op: 'add_track', name: 'Bass' }]);

    await bridge.set('cfg_readonly', '1');
    const preview = await bridge.send('run_plan', { ops, dryRun: true, snapshotBefore: 'pre' });
    expect(preview.error).toBeUndefined();
    expect(preview.data).toMatchObject({ dryRun: true, valid: true, ops: [{ op: 'add_track' }] });
    for (const dryRun of [undefined, false, 'true', 1]) {
      const res = await bridge.send('run_plan', { ops, dryRun });
      expect(res.success, String(dryRun)).toBe(false);
      expect(res.error, String(dryRun)).toMatch(/read-only mode/i);
    }
    expect(await trackCount()).toBe(before);

    await bridge.set('cfg_readonly', '0');
    await bridge.set('cfg_paused', '1');
    expect((await bridge.send('run_plan', { ops, dryRun: true }, A)).error).toMatch(/paused by user/i);
  });

  it('reports setup health', async () => {
    const { health } = await (await startBridge()).status();
    // The fake has no SWS, no Effects/reaper-mcp/ JSFX and no Scripts/__startup.lua
    expect(health).toMatchObject({ sws: false, jsfx: false, outdated: false, autostart: false });
  });

  it('sees the startup block setup writes, and echoes Start with REAPER (on until turned off)', async () => {
    const startup = ensureBridgeAutostart('-- the user\'s own startup code\n').text;
    const bridge = await startBridge('', { '/reaper/Scripts/__startup.lua': startup });
    const first = await bridge.status();
    expect(first.health.autostart).toBe(true);
    expect(first.settings.autostart).toBe(true);

    // The page writes the setting; any command makes the bridge republish its status
    await bridge.set('cfg_autostart', '0');
    await bridge.send('get_project_info');
    expect((await bridge.status()).settings.autostart).toBe(false);
    await bridge.set('cfg_autostart', '1');
    await bridge.send('get_project_info');
    expect((await bridge.status()).settings.autostart).toBe(true);
  });
});

// REAPER 7.03+: set_action_options lets the script restart itself by running its own action
const SELF_RESTART = `
  api.set_action_options = function(flags) action_options = flags end
  api.get_action_context = function() return false, "${SCRIPTS}mcp_bridge.lua", 0, 55555 end
  api.Main_OnCommand = function(id) ran_command = id end
`;

describe('restart and update requests from the page', () => {
  it('restarts only for a request carrying this run\'s token', async () => {
    const bridge = await startBridge(SELF_RESTART);
    const { control } = await bridge.status();
    expect(control).toMatchObject({ canRestart: true, canUpdate: false, restartCause: 'startup' });
    expect(control.token).toMatch(/^[0-9a-f]{16}$/);

    await bridge.set('request', 'restart-0123456789abcdef');
    await bridge.status();
    expect(await bridge.eval('ran_command')).toBeNull();
    expect(await bridge.ext('request')).toBeNull(); // consumed either way


    await bridge.set('request', `restart-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('action_options')).toBe(3); // this re-run starts the installed copy again
    expect(await bridge.eval('ran_command')).toBe(55555);
    await bridge.rerun();
    expect((await bridge.status()).control.restartCause).toBe('restart');
    await bridge.rerun();
    expect((await bridge.status()).control.restartCause).toBe('startup');
  });

  // setup wrote mcp_update.conf for a developer clone; the clone has scripts/update.sh
  const DEV_CLONE = {
    '/clone/scripts/update.sh': '',
    [`${SCRIPTS}mcp_update.conf`]: 'repo=/clone\nnode=/usr/local/bin/node\ndev=1\n',
  };

  it.each(['update', 'rebuild'])('publishes %s on the new run after installing a changed script', async (kind) => {
    const bridge = await startBridge(SELF_RESTART + '\nos.execute = function() return true end', DEV_CLONE);
    const { control } = await bridge.status();
    await bridge.set('request', `${kind}-${control.token}`);
    await bridge.status();
    await bridge.eval(`(function()
      local script = assert(io.open("${SCRIPTS}mcp_bridge.lua", "a"))
      script:write("\\n-- installed copy\\n"); script:close()
      local result = assert(io.open("${BRIDGE_DIR}update.exit", "w"))
      result:write("0\\n"); result:close()
    end)()`);
    await new Promise((resolve) => setTimeout(resolve, 1100)); // the bridge reads the exit file once a second
    await bridge.status();
    expect(await bridge.eval('ran_command')).toBe(55555);

    await bridge.rerun();
    const restarted = (await bridge.status()).control;
    expect(restarted.restartCause).toBe(kind);
    expect(restarted.token).not.toBe(control.token);
    expect(restarted.update).toBeUndefined();
    expect(await bridge.ext('restart_cause')).toBeNull();
  });

  it('developer mode follows setup until the page chooses, and rebuilds the working tree', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', DEV_CLONE);
    let status = await bridge.status();
    expect(status.control.canUpdate).toBe(true);
    expect(status.settings.dev).toBe(true);

    await bridge.set('request', `rebuild-${status.control.token}`);
    await bridge.status(); // requests are handled after the tick's publish: the next one shows it
    status = await bridge.status();
    expect(status.control.update).toMatchObject({ kind: 'rebuild', state: 'running' });
    expect(await bridge.eval('executed')).toContain('./scripts/update.sh --rebuild');

    await bridge.set('cfg_dev', '0');
    expect((await bridge.status()).settings.dev).toBe(false);
  });

  // setup from an npm install wrote mcp_update.conf with the node and CLI that `reaper-mcp update` runs
  const NPM_INSTALL = {
    '/pkg/main.js': '',
    [`${SCRIPTS}mcp_update.conf`]: "mode=npm\nnode=/usr/local/bin/node\ncli=/pkg/main.js\ndev=0\n",
  };

  it('updates an npm install by running reaper-mcp update, and never offers a rebuild', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    let status = await bridge.status();
    expect(status.control).toMatchObject({ canUpdate: true, updateSource: 'npm' });
    expect(status.settings.dev).toBe(false);

    await bridge.set('request', `rebuild-${status.control.token}`);
    await bridge.status();
    expect((await bridge.status()).control.update).toBeUndefined();

    await bridge.set('request', `update-${status.control.token}`);
    await bridge.status();
    status = await bridge.status();
    expect(status.control.update).toMatchObject({ kind: 'update', state: 'running' });
    expect(await bridge.eval('executed')).toContain("'/usr/local/bin/node' '/pkg/main.js' update");
  });

  it('tells an install from "nothing newer" by the updater\'s exit code,', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    const { control } = await bridge.status();
    await bridge.set('request', `update-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('executed')).toContain('update --bridge');
    await bridge.eval(`(function() local f = io.open("${BRIDGE_DIR}update.exit", "w") f:write("3\\n") f:close() return true end)()`);
    await new Promise((resolve) => setTimeout(resolve, 1100)); // the bridge reads the exit file once a second
    await bridge.status();
    expect((await bridge.status()).control.update).toMatchObject({ kind: 'update', state: 'current' });
  });

  it('installs the Python sidecar from the page, with the part the failed tool asked for, and reports how it ended', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    let status = await bridge.status();
    expect(status.control.canInstallSidecar).toBe(true);

    await bridge.set('request', `sidecarsep-${status.control.token}`);
    await bridge.status();
    expect(await bridge.eval('executed')).toContain("'/pkg/main.js' setup-sidecar --yes --with-separation");
    expect((await bridge.status()).control.sidecar).toMatchObject({ kind: 'sidecarsep', state: 'running' });

    // a second click while it runs starts nothing new
    await bridge.eval('(function() executed = nil return true end)()');
    await bridge.set('request', `sidecar-${status.control.token}`);
    await bridge.status();
    expect(await bridge.eval('executed')).toBeNull();

    await bridge.eval(`(function() local f = io.open("${BRIDGE_DIR}sidecar.exit", "w") f:write("0\\n") f:close() return true end)()`);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await bridge.status();
    status = await bridge.status();
    expect(status.control.sidecar).toMatchObject({ kind: 'sidecarsep', state: 'done' });
  });

  it('runs one background job at a time: an update never starts under an install, nor an install under an update', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    const { control } = await bridge.status();

    await bridge.set('request', `sidecarlite-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('executed')).toContain('setup-sidecar --yes --without-aesthetics');
    await bridge.eval('(function() executed = nil return true end)()');
    await bridge.set('request', `update-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('executed')).toBeNull();
    expect((await bridge.status()).control.update).toBeUndefined();

    const other = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    const again = (await other.status()).control;
    await other.set('request', `update-${again.token}`);
    await other.status();
    await other.eval('(function() executed = nil return true end)()');
    await other.set('request', `sidecar-${again.token}`);
    await other.status();
    expect(await other.eval('executed')).toBeNull();
    expect((await other.status()).control.sidecar).toBeUndefined();
  });

  it('reports a failed sidecar install, and ignores a request with the wrong token', async () => {
    const bridge = await startBridge('os.execute = function(cmd) executed = cmd return true end', NPM_INSTALL);
    const { control } = await bridge.status();
    await bridge.set('request', 'sidecar-deadbeef');
    await bridge.status();
    expect((await bridge.status()).control.sidecar).toBeUndefined();

    await bridge.set('request', `sidecar-${control.token}`);
    await bridge.status();
    await bridge.eval(`(function() local f = io.open("${BRIDGE_DIR}sidecar.exit", "w") f:write("1\\n") f:close() return true end)()`);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await bridge.status();
    expect((await bridge.status()).control.sidecar).toMatchObject({ kind: 'sidecar', state: 'failed' });
  });

  it('does not offer a sidecar install when no CLI is known', async () => {
    const bridge = await startBridge('', { [`${SCRIPTS}mcp_update.conf`]: 'repo=/clone\ndev=0\n', '/clone/scripts/update.sh': '' });
    expect((await bridge.status()).control.canInstallSidecar).toBe(false);
  });

  it('says the bridge is ReaPack\'s when it runs from ReaPack\'s folder, so the page can point at ReaPack', async () => {
    const reapack = "api.get_action_context = function() return false, \"" + SCRIPTS + "reaper-mcp/MCP Bridge/mcp_bridge.lua\", 0, 55555 end";
    expect((await (await startBridge(reapack)).status()).control.reapack).toBe(true);
    expect((await (await startBridge(SELF_RESTART)).status()).control.reapack).toBe(false);
  });

  it('offers no update when the CLI the config names is gone', async () => {
    const bridge = await startBridge('', { [`${SCRIPTS}mcp_update.conf`]: NPM_INSTALL[`${SCRIPTS}mcp_update.conf`] });
    expect((await bridge.status()).control.canUpdate).toBe(false);
  });

  it('reports source changes since the last install only in developer mode', async () => {
    const exec = 'os.execute = function(cmd) executed = cmd return true end';
    const clean = await startBridge(exec, DEV_CLONE);
    expect((await clean.status()).control.changed).toBe(false);
    expect(await clean.eval('executed')).toMatch(/find .* -newer '.*mcp_update\.conf' -print -quit/);

    // the background find left a match from its last run
    const edited = await startBridge(exec, { ...DEV_CLONE, source_changes: 'apps/bridge-ui/src/App.tsx\n' });
    expect((await edited.status()).control.changed).toBe(true);

    const user = await startBridge(exec, { ...DEV_CLONE, [`${SCRIPTS}mcp_update.conf`]: 'repo=/clone\ndev=0\n', source_changes: 'x\n' });
    expect((await user.status()).control.changed).toBe(false);
    expect(await user.eval('executed')).toBeNull();
  });

  it('offers no restart on REAPER without set_action_options', async () => {
    const { control } = await (await startBridge('api.set_action_options = false')).status();
    expect(control.canRestart).toBe(false);
  });
});

// REAPER's EnumInstalledFX(i) -> ok, name, ident; false past the end
const INSTALLED = `
  local installed = { { "VST3: Pro-Q 3 (FabFilter)", "Pro-Q 3.vst3" }, { "JS: Dynamics/1175_compressor", "Dynamics/1175_compressor" }, { "AU: Helix Native (Line 6)", "" }, { "JS: 3o.gfxlib.jsfx-inc", "3o.gfxlib.jsfx-inc" }, { "VST3i: Kontakt 7 (Native Instruments) (64 out)", "" } }
  api.EnumInstalledFX = function(i)
    local fx = installed[i + 1]
    if not fx then return false end
    return true, fx[1], fx[2]
  end
`;

describe('installed FX', () => {
  it('lists what REAPER has installed, not the FX browser folders', async () => {
    const bridge = await startBridge(INSTALLED);
    const res = (await bridge.send('list_available_fx')) as { success: boolean; data?: { fxList: Array<{ name: string; type: string; path: string }>; total: number; source: string } };
    expect(res.data).toMatchObject({ total: 4, source: 'reaper' });
    expect(res.data?.fxList[0]).toEqual({ name: 'VST3: Pro-Q 3 (FabFilter)', type: 'VST3', path: 'Pro-Q 3.vst3' });

    const au = (await bridge.send('list_available_fx', { category: 'au' })) as { data?: { fxList: Array<{ name: string }> } };
    expect(au.data?.fxList.map((f) => f.name)).toEqual(['AU: Helix Native (Line 6)']);
  });

  it('filters by the categories of the FX browser as well as by format', async () => {
    const bridge = await startBridge(INSTALLED, { '/reaper/reaper-fxtags.ini': '[category]\r\nPro_Q_3.vst3=EQ|Mastering\r\n' });
    type Listing = { data?: { fxList: Array<{ name: string; categories?: string[] }>; total: number; warning?: string } };
    const list = async (category?: string) => ((await bridge.send('list_available_fx', { category })) as Listing).data;

    expect((await list('eq'))?.fxList).toEqual([
      { name: 'VST3: Pro-Q 3 (FabFilter)', type: 'VST3', path: 'Pro-Q 3.vst3', categories: ['EQ', 'Mastering'] },
    ]);
    expect((await list('VST3'))?.total).toBe(2);
    expect((await list('js'))?.fxList[0]).not.toHaveProperty('categories');

    const none = await list('compressor');
    expect(none).toMatchObject({ total: 0 });
    expect(none?.warning).toBe("No installed FX has the category or format 'compressor'. Categories here: EQ, Mastering.");

    const found = (await bridge.send('search_fx', { query: 'pro-q' })) as { data?: { matches: Array<{ categories?: string[] }> } };
    expect(found.data?.matches[0].categories).toEqual(['EQ', 'Mastering']);
  });

  it('says so when this REAPER cannot enumerate FX', async () => {
    const bridge = await startBridge('api.EnumInstalledFX = false');
    const res = (await bridge.send('list_available_fx')) as { data?: { total: number; source: string; warning?: string } };
    expect(res.data).toMatchObject({ total: 0, source: 'none' });
    expect(res.data?.warning).toMatch(/6\.37/);
  });

  it('publishes the installed list for the status page', async () => {
    const bridge = await startBridge(INSTALLED);
    await bridge.status();
    const feed = JSON.parse((await bridge.ext('installed')) as string);
    expect(feed).toEqual({
      v: 1,
      supported: true,
      fx: [
        { n: 'VST3: Pro-Q 3 (FabFilter)', t: 'VST3' },
        { n: 'JS: Dynamics/1175_compressor', t: 'JS' },
        { n: 'AU: Helix Native (Line 6)', t: 'AU' },
        { n: 'VST3i: Kontakt 7 (Native Instruments) (64 out)', t: 'VST3' },
      ],
    });
  });
});

describe('FX used in the project', () => {
  it('counts each plugin across the project, by its own name', async () => {
    const bridge = await startBridge(`
      api.tracks[1].fx = { { name = "VST3: Pro-Q 3 (FabFilter)" }, { name = "ReaComp" }, { name = "VST3: Pro-Q 3 (FabFilter)" } }
      -- a renamed instance still counts under the plugin's own name
      api.TrackFX_GetNamedConfigParm = function(tr, i, key)
        if key == "fx_name" and tr.fx[i + 1].name == "ReaComp" then return true, "VST: ReaComp (Cockos)" end
        return false, ""
      end
    `);
    await bridge.status();
    expect(JSON.parse((await bridge.ext('used')) as string)).toEqual({
      v: 1,
      fx: [
        { n: 'VST3: Pro-Q 3 (FabFilter)', c: 2 },
        { n: 'VST: ReaComp (Cockos)', c: 1 },
      ],
    });
  });
});

describe('persistent history', () => {
  const json = async <T,>(bridge: Awaited<ReturnType<typeof startBridge>>, key: string) =>
    JSON.parse((await bridge.ext(key)) as string) as T;
  const total = (rows: Row[]) => rows.reduce((sum, r) => sum + r[1], 0);

  it('survives a bridge restart', async () => {
    const first = await startBridge();
    await first.send('get_project_info', {}, A);
    await first.send('list_tracks', {}, A);
    await first.send('no_such_command', {}, A);
    await first.exit();
    const files = {
      'history_log.jsonl': (await first.file('history_log.jsonl')) as string,
      'history.json': (await first.file('history.json')) as string,
    };
    engine?.global.close();
    engine = undefined;

    const second = await startBridge('', files);
    const { recent } = await second.status();
    expect(recent.map((e) => [e.n, e.c, e.ok])).toEqual([
      [3, 'no_such_command', false],
      [2, 'list_tracks', true],
      [1, 'get_project_info', true],
    ]);
    // The saved log is published when the page asks for it, echoing the request
    await second.set('log_want', '111');
    await second.status();
    const log = await json<{ req: string; entries: Entry[] }>(second, 'log');
    expect(log.req).toBe('111');
    expect(log.entries.map((e) => e.n)).toEqual([3, 2, 1]);
    expect(total((await json<History>(second, 'history')).b)).toBe(3);
    const long = await json<LongHistory>(second, 'history_long');
    expect(long.tiers.map((t) => [t.size, total(t.b)])).toEqual([[60000, 3], [600000, 3]]);

    // Numbering continues, so the page can tell new entries from the saved ones
    await second.send('list_tracks', {}, A);
    expect((await second.status()).recent[0].n).toBe(4);
  });

  // The fake REAPER has no directory listing: track the segment files the bridge writes or removes, and any left by an earlier run
  const SEGMENT_FS = (existing: string[] = []) => `
    SEGS = {}
    for _, n in ipairs({ ${existing.map((n) => `"${n}"`).join(', ')} }) do SEGS[n] = true end
    local real_open = io.open
    io.open = function(p, m)
      local n = p:match("(history_log_[%d_]+%.jsonl)$")
      if n and m == "w" then SEGS[n] = true end
      return real_open(p, m)
    end
    local real_remove = os.remove
    os.remove = function(p) local n = p:match("(history_log_[%d_]+%.jsonl)$"); if n then SEGS[n] = nil end return real_remove(p) end
    api.EnumerateFiles = function(dir, i)
      local names = {}
      for n in pairs(SEGS) do names[#names + 1] = n end
      table.sort(names)
      return names[i + 1]
    end
  `;
  const entry = (n: number, t: number) => ({ n, t, c: 'list_tracks', ms: 1, ok: true });
  const jsonl = (entries: unknown[]) => entries.map((l) => JSON.stringify(l)).join('\n') + '\n';

  it('drops persisted history past retention and keeps the newest in memory, the rest in segment files', async () => {
    const now = Date.now();
    const day = 24 * 3600 * 1000;
    const old = entry(1, now - 8 * day);
    const lines = [old, ...Array.from({ length: 2600 }, (_, i) => entry(i + 2, now - 60_000 + i))];
    const bucket = (size: number, t: number): Row => [Math.floor(t / size), 5, 0, 0, 10];
    const history = {
      v: 1,
      tiers: [
        { size: 10000, b: [bucket(10000, now - 2 * 3600 * 1000), bucket(10000, now - 60_000)] },
        { size: 60000, b: [bucket(60000, now - 2 * day), bucket(60000, now - 60_000)] },
        { size: 600000, b: [bucket(600000, now - 8 * day), bucket(600000, now - 6 * day)] },
      ],
    };
    const bridge = await startBridge(SEGMENT_FS(), {
      'history_log.jsonl': jsonl(lines),
      'history.json': JSON.stringify(history),
    });
    await bridge.set('log_want', '1');
    await bridge.status();

    const log = await json<{ entries: Entry[]; older: boolean }>(bridge, 'log');
    expect(log.entries).toHaveLength(2000);
    expect(log.entries[0].n).toBe(2601);
    expect(log.entries.every((e) => e.t > now - 7 * day)).toBe(true);
    // The page is told there is more to load, and the active file holds only what memory does
    expect(log.older).toBe(true);
    expect(((await bridge.file('history_log.jsonl')) as string).trim().split('\n')).toHaveLength(2000);

    expect(total((await json<History>(bridge, 'history')).b)).toBe(5);
    const long = await json<LongHistory>(bridge, 'history_long');
    expect(long.tiers.map((t) => [t.size, total(t.b)])).toEqual([[60000, 5], [600000, 5]]);
  });

  it('rotates the oldest entries into a segment file as the log outgrows memory, and serves them on request', async () => {
    const now = Date.now();
    const bridge = await startBridge(SEGMENT_FS(), { 'history_log.jsonl': jsonl(Array.from({ length: 1999 }, (_, i) => entry(i + 1, now - 5000 + i))) });
    await bridge.send('list_tracks', {}, A); // 2000: still all in memory
    await bridge.set('log_want', '1');
    await bridge.status();
    expect((await json<{ older: boolean }>(bridge, 'log')).older).toBe(false);

    await bridge.send('list_tracks', {}, A); // 2001: the oldest 500 move out
    await bridge.set('log_want', '2');
    await bridge.status();
    const log = await json<{ entries: Entry[]; older: boolean }>(bridge, 'log');
    expect(log.entries).toHaveLength(1501);
    expect(log.entries[log.entries.length - 1].n).toBe(500 + 1);
    expect(log.older).toBe(true);

    // The page asks for what lies below the oldest entry it holds
    await bridge.set('log_older', '77-501');
    await bridge.status();
    const page = await json<{ req: string; more: boolean; entries: Entry[] }>(bridge, 'log_page');
    expect(page.req).toBe('77');
    expect(page.more).toBe(false);
    expect(page.entries).toHaveLength(500);
    expect(page.entries[0].n).toBe(500);
    expect(page.entries[499].n).toBe(1);
  });

  it('serves older segments one at a time, newest first, and says when the last one is out', async () => {
    const now = Date.now();
    const seg = (first: number, last: number) =>
      [`history_log_${first}_${last}_${now - 1000}.jsonl`, jsonl(Array.from({ length: last - first + 1 }, (_, i) => entry(first + i, now - 1000 - (last - first - i))))] as const;
    const [nameA, bodyA] = seg(1, 3);
    const [nameB, bodyB] = seg(4, 6);
    const bridge = await startBridge(SEGMENT_FS([nameA, nameB]), {
      [nameA]: bodyA,
      [nameB]: bodyB,
      'history_log.jsonl': jsonl([entry(7, now)]),
    });
    await bridge.set('log_want', '1');
    await bridge.status();
    expect((await json<{ older: boolean }>(bridge, 'log')).older).toBe(true);

    await bridge.set('log_older', '1-7');
    await bridge.status();
    let page = await json<{ req: string; more: boolean; entries: Entry[] }>(bridge, 'log_page');
    expect(page.entries.map((e) => e.n)).toEqual([6, 5, 4]);
    expect(page.more).toBe(true);

    await bridge.set('log_older', '2-4');
    await bridge.status();
    page = await json<{ req: string; more: boolean; entries: Entry[] }>(bridge, 'log_page');
    expect(page.req).toBe('2');
    expect(page.entries.map((e) => e.n)).toEqual([3, 2, 1]);
    expect(page.more).toBe(false);

    // Nothing below the oldest segment
    await bridge.set('log_older', '3-1');
    await bridge.status();
    expect((await json<{ entries: Entry[]; more: boolean }>(bridge, 'log_page')).entries).toEqual([]);
  });

  it('removes a segment once its newest entry is older than the week the timeline keeps', async () => {
    const stale = `history_log_1_3_${Date.now() - 8 * 24 * 3600 * 1000}.jsonl`;
    const bridge = await startBridge(SEGMENT_FS([stale]), {
      [stale]: jsonl([entry(1, Date.now() - 9 * 24 * 3600 * 1000)]),
      'history_log.jsonl': jsonl([entry(4, Date.now())]),
    });
    await bridge.set('log_want', '1');
    await bridge.status();
    expect((await json<{ older: boolean }>(bridge, 'log')).older).toBe(false);
    expect(await bridge.eval(`SEGS["${stale}"]`)).toBeNull();
  });

  it('keeps numbering after a week without REAPER, when the saved log has expired', async () => {
    const old = { n: 800, t: Date.now() - 8 * 24 * 3600 * 1000, c: 'list_tracks', ms: 1, ok: true };
    const bridge = await startBridge('', {
      'history_log.jsonl': JSON.stringify(old) + '\n',
      'history.json': JSON.stringify({ v: 1, seq: 800, tiers: [] }),
    });
    await bridge.send('list_tracks', {}, A);
    expect((await bridge.status()).recent.map((e) => e.n)).toEqual([801]);
  });

  it('publishes the saved log only when asked', async () => {
    const bridge = await startBridge();
    await bridge.send('list_tracks', {}, A);
    await bridge.status();
    expect(await bridge.ext('log')).toBeNull();
  });
});

describe('stuck web-server sockets', () => {
  // A controllable clock, a fake lsof that reports `STUCK`, and no window opened on start
  const SETUP = `
    skew = 0
    api.time_precise = function() return os.clock() + skew end
    ext["MCPBridge/cfg_open_on_start"] = "0"
    console = ""
    api.ShowConsoleMsg = function(m) console = console .. m end
    lsof_calls = {}
    STUCK = "85"
    os.execute = function(cmd)
      lsof_calls[#lsof_calls + 1] = cmd
      local f = io.open("${BRIDGE_DIR}web_sockets", "w"); f:write(STUCK .. "\\n"); f:close()
      return true
    end
  `;
  const INI = (cnt: number) => ({ '/reaper/reaper.ini': `[REAPER]\ncsurf_0=HTTP 0 8099 '' 'mcp_bridge.html' 0 ''\ncsurf_cnt=${cnt}\n` });

  it('counts them in the background and reports them, warning once in the console near the limit', async () => {
    const bridge = await startBridge(SETUP, INI(1));
    expect((await bridge.status()).web).toBeUndefined(); // the first count is still running
    expect(await bridge.eval('lsof_calls[1]')).toContain('-iTCP:8099');
    await bridge.eval('(function() skew = 31 end)()');
    await bridge.status(); // this tick reads the count; the next one publishes it
    expect((await bridge.status()).web).toEqual({ stuck: 85, limit: 100 });
    expect(await bridge.eval('console')).toBe('');

    await bridge.eval('(function() STUCK = "95"; skew = 62 end)()');
    await bridge.status();
    await bridge.eval('(function() skew = 93 end)()');
    await bridge.status();
    expect((await bridge.status()).web).toEqual({ stuck: 95, limit: 100 });
    expect(await bridge.eval('console')).toContain('Restart REAPER');
  });

  it('ignores a count left by an earlier REAPER run', async () => {
    const bridge = await startBridge(`${SETUP} os.execute = function() return true end`, { ...INI(1), web_sockets: '99\n' });
    await bridge.eval('(function() skew = 31 end)()');
    await bridge.status();
    expect((await bridge.status()).web).toBeUndefined();
  });

  it('does nothing when the web interface is past csurf_cnt, which REAPER ignores', async () => {
    const bridge = await startBridge(SETUP, INI(0));
    await bridge.eval('(function() skew = 31 end)()');
    expect((await bridge.status()).web).toBeUndefined();
    expect(await bridge.eval('#lsof_calls')).toBe(0);
  });
});

describe('status page link on writes', () => {
  const INI = { '/reaper/reaper.ini': `[REAPER]\ncsurf_0=HTTP 0 8123 '' 'mcp_bridge.html' 0 ''\ncsurf_cnt=1\n` };
  const NO_WINDOW = `ext["MCPBridge/cfg_open_on_start"] = "0"; os.execute = function() return true end`;

  it('answers a write with the link to its own entry on the page, at the port REAPER serves it on', async () => {
    const bridge = await startBridge(NO_WINDOW, INI);
    await bridge.send('get_project_info');
    const res = (await bridge.send('set_track_property', { trackIndex: 0, property: 'volume', value: -3 }));
    const { recent } = await bridge.status();
    expect(recent[0].c).toBe('set_track_property');
    expect(res._page).toBe(`http://localhost:8123/mcp_bridge.html?view=%22calls%22&entry=${recent[0].n}`);
  });

  it('gives no link for a read, a refused write or a write blocked by read-only', async () => {
    const bridge = await startBridge(NO_WINDOW, INI);
    const read = (await bridge.send('list_tracks'));
    const refused = (await bridge.send('set_track_property', { trackIndex: 99, property: 'volume', value: -3 }));
    await bridge.set('cfg_readonly', '1');
    const blocked = (await bridge.send('set_track_property', { trackIndex: 0, property: 'volume', value: -3 }));
    expect(read._page).toBeUndefined();
    expect(refused.success).toBe(false);
    expect(refused._page).toBeUndefined();
    expect(blocked.success).toBe(false);
    expect(blocked._page).toBeUndefined();
  });

  it('gives no link for the meter cleanup a measurement ends with', async () => {
    const bridge = await startBridge(NO_WINDOW, INI);
    const cleanup = await bridge.send('remove_mcp_meters', { trackIndices: '[0]' });
    expect(cleanup.success).toBe(true);
    expect(cleanup._page).toBeUndefined();
  });

  it('gives no link when REAPER has no web interface', async () => {
    const bridge = await startBridge(NO_WINDOW, { '/reaper/reaper.ini': '[REAPER]\ncsurf_cnt=0\n' });
    const res = (await bridge.send('set_track_property', { trackIndex: 0, property: 'volume', value: -3 }));
    expect(res.success).toBe(true);
    expect(res._page).toBeUndefined();
  });
});

describe('two bridges on one folder', () => {
  const heartbeatNow = () => JSON.stringify({ timestamp: Date.now(), reaperVersion: '7.40', projectName: '' });
  const clock = `fake_now = 0; api.time_precise = function() return fake_now end; console = {}; api.ShowConsoleMsg = function(m) table.insert(console, m) end`;

  it('stands down, and says why, when another bridge keeps writing its heartbeat', async () => {
    const bridge = await startBridge(clock, { 'heartbeat.json': heartbeatNow() });
    await bridge.eval('next_tick()');
    expect(await bridge.eval('#console')).toBe(0); // still waiting: the other bridge may be restarting
    await bridge.eval('(function() fake_now = 7 end)()');
    await bridge.eval('next_tick()');
    expect(String(await bridge.eval('console[1]'))).toContain('another bridge is already serving');
    expect(await bridge.file('heartbeat.json')).toContain('"timestamp"'); // untouched: it still belongs to the other bridge
  });

  it('starts once the other bridge has stopped, as in a restart', async () => {
    const bridge = await startBridge(clock, { 'heartbeat.json': heartbeatNow() });
    await bridge.eval('os.remove("/reaper/Scripts/mcp_bridge_data/heartbeat.json")');
    await bridge.eval('next_tick()');
    const answer = await bridge.send('get_project_info');
    expect(answer.success).toBe(true);
  });

  it('starts at once when the heartbeat in the folder is stale', async () => {
    const old = JSON.stringify({ timestamp: Date.now() - 60_000 });
    const bridge = await startBridge('', { 'heartbeat.json': old });
    expect((await bridge.send('get_project_info')).success).toBe(true);
  });

  it('removes its heartbeat when it exits, so a restart need not wait for it to go stale', async () => {
    const bridge = await startBridge();
    expect(await bridge.file('heartbeat.json')).not.toBeNull();
    await bridge.exit();
    expect(await bridge.file('heartbeat.json')).toBeNull();
  });
});

describe('instance name in the status feed', () => {
  it('carries the name an instance was made with, so its page can say which REAPER it is', async () => {
    const bridge = await startBridge('', { [`${SCRIPTS}mcp_instance.conf`]: 'name=background\n' });
    expect((await bridge.status()).instance).toBe('background');
  });

  it('says nothing in the REAPER a person works in', async () => {
    const bridge = await startBridge();
    expect((await bridge.status()).instance).toBeUndefined();
  });
});

describe('quit request from an instance', () => {
  const NAMED = { [`${SCRIPTS}mcp_instance.conf`]: 'name=background\n' };

  it('asks REAPER to quit (File: Quit, which asks about unsaved changes itself) for this run\'s token', async () => {
    const bridge = await startBridge(SELF_RESTART, NAMED);
    const { control } = await bridge.status();
    await bridge.set('request', `quit-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('ran_command')).toBe(40004);
  });

  it('ignores a wrong token', async () => {
    const bridge = await startBridge(SELF_RESTART, NAMED);
    await bridge.status();
    await bridge.set('request', 'quit-0123456789abcdef');
    await bridge.status();
    expect(await bridge.eval('ran_command')).toBeNull();
  });

  it('never quits the REAPER a person works in, even with the right token', async () => {
    const bridge = await startBridge(SELF_RESTART);
    const { control } = await bridge.status();
    await bridge.set('request', `quit-${control.token}`);
    await bridge.status();
    expect(await bridge.eval('ran_command')).toBeNull();
  });
});

describe('phone remote switch', () => {
  const NPM = {
    [`${SCRIPTS}mcp_update.conf`]: 'mode=npm\nnode=/usr/local/bin/node\ncli=/pkg/main.js\ndev=0\n',
    '/pkg/main.js': '',
  };
  const EXEC = 'launched = nil; os.execute = function(cmd) if cmd:find(" remote ", 1, true) then launched = cmd end; return true end';

  it('starts the server of this install for this run’s token', async () => {
    const bridge = await startBridge(EXEC, NPM);
    const { control } = await bridge.status();
    expect(control).toMatchObject({ phoneRemote: { on: false } });
    await bridge.set('request', `remoteon-${control.token}`);
    await bridge.status(); // the request is read after this tick's publish
    expect((await bridge.status()).control).toMatchObject({ phoneRemote: { on: true, running: false } });
    expect(await bridge.eval('launched')).toContain("'/usr/local/bin/node' '/pkg/main.js' remote --switched");
  });

  it('ignores a wrong token', async () => {
    const bridge = await startBridge(EXEC, NPM);
    await bridge.status();
    await bridge.set('request', 'remoteon-0123456789abcdef');
    await bridge.status();
    expect((await bridge.status()).control).toMatchObject({ phoneRemote: { on: false } });
    expect(await bridge.eval('launched')).toBeNull();
  });
});
