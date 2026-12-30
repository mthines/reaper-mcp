/**
 * Snapshots on the status page: mcp_bridge.lua + mcp_snapshots_ui_lib.lua run in real Lua (wasmoon)
 * against the fake ReaScript API, driven only through the ExtState keys the page reads and writes
 * (`snap_seen`, `snap_req`, `snapshots`) and observed through the project, the files and the status feed.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';

const REAPER_DIR = join(__dirname, '../../../reaper');
const FAKE_SRC = readFileSync(join(__dirname, '__fixtures__/fake_reaper.lua'), 'utf8');
const SCRIPTS = '/reaper/Scripts/';
const MEDIA = '/reaper/media';
const SNAP_DIR = '/reaper/projects/.reaper-mcp/snapshots/';
const LIBS = [
  'mcp_plan_lib.lua', 'mcp_actions_lib.lua', 'mcp_tracks_lib.lua', 'mcp_project_lib.lua',
  'mcp_items_lib.lua', 'mcp_mixing_lib.lua', 'mcp_envelopes_lib.lua', 'mcp_edit_views_lib.lua', 'mcp_snapshots_ui_lib.lua',
  'mcp_snapshot_lib.lua', 'mcp_snapshot_next.lua', 'mcp_snapshot_quick_save.lua',
];

interface Listed { name: string; description: string; timestamp: number; trackCount?: number; scoped: boolean; fullChunk: boolean }
interface Published {
  v: number;
  storage: string;
  current?: string;
  snapshots: Listed[];
  result?: { id: string; op: string; name: string; ok: boolean; error?: string; tracksRestored?: number };
}
interface Entry { n: number; c: string; ok: boolean; e?: string; src?: string }

let engine: LuaEngine | undefined;
afterEach(() => {
  engine?.global.close();
  engine = undefined;
});

const hex = (s: string) => Buffer.from(s, 'utf8').toString('hex');

/** A snapshot as the bridge's snapshot_save wrote it before metadata-first saves: description after mixerState */
const LEGACY_SCOPED = JSON.stringify({
  timestamp: 1761800000000,
  name: 'mix-A',
  mixerState: { version: 2, scoped: true, fullChunk: true, tracks: [{ index: 0, name: 'Kick', chunkB64: Buffer.from('<TRACK\nNAME "Kick"\nVOLPAN 0.5 0\n>\n').toString('base64') }] },
  description: 'Wide chorus',
});

/** A whole-mixer, param-value snapshot that sets the Kick to 0.5 (linear) */
const PARAMS_B = JSON.stringify({
  name: 'mix-B',
  description: 'Quieter kick',
  timestamp: 1761800100000,
  mixerState: { version: 2, fullChunk: false, tracks: [{ index: 0, name: 'Kick', volume: 0.5, pan: 0, mute: false, solo: false, fx: [], sends: [] }] },
});

async function startBridge(files: Record<string, string> = {}, before = '', libs = LIBS) {
  const factory = new LuaFactory();
  await factory.mountFile(`${SCRIPTS}mcp_bridge.lua`, readFileSync(join(REAPER_DIR, 'mcp_bridge.lua'), 'utf8'));
  for (const lib of libs) await factory.mountFile(SCRIPTS + lib, readFileSync(join(REAPER_DIR, lib), 'utf8'));
  await factory.mountFile(`${SCRIPTS}mcp_bridge_data/.keep`, '');
  await factory.mountFile(`${SNAP_DIR}.keep`, '');
  for (const [name, content] of Object.entries(files)) await factory.mountFile(name.startsWith('/') ? name : SNAP_DIR + name, content);
  const lua = await factory.createEngine();
  engine = lua;
  await lua.doString(FAKE_SRC);
  lua.global.set('SEEDED', Object.keys(files).map((n) => (n.startsWith('/') ? n : SNAP_DIR + n)));
  const { FS } = (await factory.getLuaModule()).module as unknown as { FS: { mkdir(path: string): void } };
  lua.global.set('mkdir', (path: string) => {
    const parts = path.split('/').filter(Boolean);
    parts.forEach((_, i) => {
      try {
        FS.mkdir(`/${parts.slice(0, i + 1).join('/')}`);
      } catch {
        // already there
      }
    });
  });
  await lua.doString(`
    local api = new_fake({ tracks = { { name = "Kick" } } })
    -- The open project: its file ("" until the first Save) and what it keeps itself (SetProjExtState)
    project = { file = "/reaper/projects/song.rpp", ext = {} }
    api.EnumProjects = function() return "proj", project.file end
    api.GetProjExtState = function(_, s, k) local v = project.ext[s .. "/" .. k]; return v and 1 or 0, v or "" end
    api.SetProjExtState = function(_, s, k, v) project.ext[s .. "/" .. k] = v; return #v end
    api.RecursiveCreateDirectory = function(dir) mkdir(dir); return 1 end
    ext, clock = {}, 100
    -- Files the snapshot folder holds: seeded ones plus any the bridge writes (wasmoon has no directory listing)
    known = {}
    for _, p in ipairs(SEEDED) do known[p] = true end
    local real_open = io.open
    io.open = function(path, mode)
      local f, err = real_open(path, mode)
      if f and mode and mode:find("[wa]") then known[path] = true end
      return f, err
    end
    local real_rename = os.rename
    -- The virtual disk keeps a file that is renamed over, and shows it again once the new one is deleted
    os.rename = function(from, to) known[to] = true; os.remove(to); return real_rename(from, to) end
    api.EnumerateFiles = function(dir, i)
      if i < 0 then return nil end
      local names = {}
      for path in pairs(known) do
        local f = real_open(path, "r")
        if f then f:close(); if path:sub(1, #dir) == dir and not path:find("/", #dir + 1, true) then names[#names + 1] = path:sub(#dir + 1) end end
      end
      table.sort(names)
      return names[i + 1]
    end
    api.GetResourcePath = function() return "/reaper" end
    api.GetPlayState = function() return 0 end
    -- Seen live: a project that was never saved gets REAPER's default media folder here, not an empty path
    api.GetProjectPath = function() return project.file == "" and "${MEDIA}" or project.file:match("^(.*)/") end
    api.get_ini_file = function() return "/reaper/reaper.ini" end
    api.time_precise = function() return clock end
    api.defer = function(fn) next_tick = fn end
    api.CF_GetSWSVersion = false
    api.GetExtState = function(s, k) return ext[s .. "/" .. k] or "" end
    api.SetExtState = function(s, k, v) ext[s .. "/" .. k] = v end
    api.DeleteExtState = function(s, k) ext[s .. "/" .. k] = nil end
    api.atexit = function(fn) on_exit = fn end
    reaper = setmetatable(api, { __index = function() return function() end end })
    reaper.SetMediaTrackInfo_Value(api.GetTrack(0, 0), "D_VOL", 1) -- unity
    ${before}
    dofile("${SCRIPTS}mcp_bridge.lua")
  `);

  let pings = 0;
  let reqs = 0;
  const tick = async (seconds = 0.05) => {
    await lua.doString(`clock = clock + ${seconds}; next_tick()`);
  };
  const ext = async (key: string): Promise<string | null> => (await lua.doString(`return ext["${key}"]`)) ?? null;
  const set = async (key: string, value: string | null) => {
    if (value === null) return void (await lua.doString(`ext["${key}"] = nil`));
    lua.global.set('V', value);
    await lua.doString(`ext["${key}"] = V`);
  };
  const status = async () => {
    await tick(1.1); // the heartbeat forces a status publish
    return JSON.parse((await ext('MCPBridge/status')) ?? '{}') as { recent: Entry[]; control: { token: string; snapshots?: boolean } };
  };
  return {
    tick,
    ext,
    set,
    status,
    /** An agent's command, through the command file the MCP server writes */
    async send(type: string, params: Record<string, unknown>) {
      const id = `a${++reqs}`;
      lua.global.set('CMD', JSON.stringify({ id, type, params }));
      await lua.doString(`
        local f = assert(io.open("${SCRIPTS}mcp_bridge_data/command_${id}.json", "w")); f:write(CMD); f:close()
        f = assert(io.open("${SCRIPTS}mcp_bridge_data/_notify", "w")); f:write("${id}\\n"); f:close()
      `);
      await tick();
      return id;
    },
    /** What the bridge answered an agent's command (the file the MCP server reads) */
    async response(id: string) {
      const raw = await lua.doString(`local f = io.open("${SCRIPTS}mcp_bridge_data/response_${id}.json", "r"); if not f then return nil end; local b = f:read("a"); f:close(); return b`);
      return raw ? (JSON.parse(raw) as { success: boolean; error?: string; data?: Record<string, unknown> }) : null;
    },
    /** The first item's stretch markers as "pos/source" text, from the fake project */
    async markers(): Promise<string> {
      return (await lua.doString(`
        local tk = reaper.GetActiveTake(reaper.GetTrackMediaItem(reaper.GetTrack(0, 0), 0))
        local out = {}
        for i = 0, reaper.GetTakeNumStretchMarkers(tk) - 1 do
          local _, pos, src = reaper.GetTakeStretchMarker(tk, i)
          out[#out + 1] = pos .. "/" .. src
        end
        return table.concat(out, " ")
      `)) as string;
    },
    /** The page has the Snapshots view open: it pings on every poll */
    async ping(seconds = 0.5) {
      await set('MCPBridge/snap_seen', String(++pings));
      await tick(seconds);
    },
    async published(): Promise<Published | null> {
      const raw = await ext('MCPBridge/snapshots');
      return raw ? (JSON.parse(raw) as Published) : null;
    },
    /** What the page sends for a restore or save */
    async request(op: string, name: string, description = '', token?: string) {
      return this.requestFields(op, description ? [name, description] : [name], token);
    },
    /** What the page sends: each field hex-encoded, joined by `-` (edit: name, new name, description) */
    async requestFields(op: string, fields: string[], token?: string) {
      const t = token ?? (await status()).control.token;
      const id = String(++reqs);
      await set('MCPBridge/snap_req', `${id}-${t}-${op}-${fields.map(hex).join('-')}`);
      await tick();
      return id;
    },
    async kickVolume(): Promise<number> {
      return (await lua.doString('return reaper.GetMediaTrackInfo_Value(reaper.GetTrack(0, 0), "D_VOL")')) as number;
    },
    lua: (code: string): Promise<unknown> => lua.doString(code),
    async undo(): Promise<string[]> {
      return (await lua.doString('return table.concat(reaper.undo, "|")')).split('|').filter(Boolean);
    },
    async file(name: string): Promise<string | null> {
      return (await lua.doString(`local f = io.open("${SNAP_DIR}${name}", "r"); if not f then return nil end; local b = f:read("a"); f:close(); return b`)) ?? null;
    },
  };
}

describe('snapshots of a project that was never saved', () => {
  const LEGACY_DIR = `${MEDIA}/.reaper-mcp/snapshots/`;
  const GLOBAL_DIR = `${SCRIPTS}mcp_bridge_data/snapshots/`;
  const snapshot = (name: string, volume = 0.5) => JSON.stringify({
    name, description: '', timestamp: 1761800100000,
    mixerState: { version: 2, fullChunk: false, tracks: [{ index: 0, name: 'Kick', volume, pan: 0, mute: false, solo: false, fx: [], sends: [] }] },
  });
  type Bridge = Awaited<ReturnType<typeof startBridge>>;
  const unsaved = (files: Record<string, string> = {}) => startBridge(files, 'project.file = ""');
  const firstSave = (b: Bridge, file = '/reaper/projects/song.rpp') => b.lua(`project.file = "${file}"`);
  const setKick = (b: Bridge, volume: number) => b.lua(`reaper.SetMediaTrackInfo_Value(reaper.GetTrack(0, 0), "D_VOL", ${volume})`);

  async function call(b: Bridge, type: string, params: Record<string, unknown> = {}) {
    const reply = await b.response(await b.send(type, params));
    expect(reply, type).toMatchObject({ success: true });
    return reply?.data as Record<string, unknown>;
  }
  const listed = async (b: Bridge) => ((await call(b, 'snapshot_list'))['snapshots'] as Listed[]).map((s) => s.name).sort();
  /** The same, as the next, previous and quick-save actions see it */
  const inActions = async (b: Bridge) => ((await b.lua(`
    local names = {}
    for _, s in ipairs(dofile("${SCRIPTS}mcp_snapshot_lib.lua").load_snapshots()) do names[#names + 1] = s.name end
    table.sort(names)
    return table.concat(names, "|")
  `)) as string).split('|').filter(Boolean);
  const runAction = (b: Bridge, action: string) => b.lua(`
    reaper.Help_Set = function(msg) toast = msg end
    dofile("${SCRIPTS}mcp_snapshot_${action}.lua")
    return toast
  `);
  const onPage = async (b: Bridge) => { await b.ping(2); return (await b.published())?.snapshots.map((s) => s.name).sort(); };

  it('are saved in the bridge folder, as the tools say, not in the default media folder', async () => {
    const bridge = await unsaved();
    const saved = await call(bridge, 'snapshot_save', { name: 'draft' });
    expect(saved).toMatchObject({ storageLocation: 'global', path: expect.stringContaining(GLOBAL_DIR) });
    expect(await call(bridge, 'snapshot_list')).toMatchObject({ storageLocation: 'global', total: 1 });
  });

  it('are not saved when read-only mode previews a plan with snapshotBefore, only when the plan is applied', async () => {
    const bridge = await startBridge({}, 'project.file = ""; reaper.CF_Json_Parse = false');
    const plan = { ops: JSON.stringify([{ op: 'add_track', name: 'Bass' }]), snapshotBefore: 'pre' };
    await bridge.set('MCPBridge/cfg_readonly', '1');
    expect(await call(bridge, 'run_plan', { ...plan, dryRun: true })).toMatchObject({ dryRun: true, valid: true });
    expect(await listed(bridge)).toEqual([]);

    await bridge.set('MCPBridge/cfg_readonly', '0');
    await call(bridge, 'run_plan', plan);
    expect(await listed(bridge)).toEqual(['pre']);
  });

  it('stay in the list and can be restored after the first Save of the project', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await setKick(bridge, 1);
    await firstSave(bridge);

    expect(await call(bridge, 'snapshot_list')).toMatchObject({ storageLocation: 'project', total: 1 });
    expect(await inActions(bridge)).toEqual(['draft']);
    expect(await onPage(bridge)).toEqual(['draft']);
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.25);
  });

  it('are kept by the quick-save action and found by the next action after the first Save', async () => {
    const bridge = await unsaved();
    const saved = String(await runAction(bridge, 'quick_save'));
    expect(saved).toMatch(/^Saved: .+ \(1 tracks\)$/);
    await firstSave(bridge);

    const name = saved.slice('Saved: '.length, -' (1 tracks)'.length);
    expect(await runAction(bridge, 'next')).toBe(`Snapshot 1/1: ${name}`); // "Restore failed: …" otherwise
    expect(await listed(bridge)).toHaveLength(1);
  });

  it('do not show up in another project, saved or not, and cannot be overwritten from there', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });

    await bridge.lua('first = project; project = { file = "", ext = {} }');
    expect(await listed(bridge)).toEqual([]);
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge, '/reaper/other/b.rpp');
    expect(await listed(bridge)).toEqual(['draft']);

    await bridge.lua('project = first');
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.25);
  });

  it.each([['the default media folder', LEGACY_DIR], ['the bridge folder', GLOBAL_DIR]])('from earlier releases in %s are listed and restored while the project is unsaved', async (_where, dir) => {
    const bridge = await unsaved({ [`${dir}old.json`]: snapshot('old') });
    expect(await listed(bridge)).toEqual(['old']);
    expect(await inActions(bridge)).toEqual(['old']);
    expect(await onPage(bridge)).toEqual(['old']);
    await call(bridge, 'snapshot_restore', { name: 'old' });
    expect(await bridge.kickVolume()).toBe(0.5);

    // Nothing says which project they belong to, so a saved project does not take them over
    await firstSave(bridge);
    expect(await listed(bridge)).toEqual([]);
    expect(await bridge.lua(`local f = io.open("${dir}old.json"); if f then f:close() end; return f ~= nil`)).toBe(true);
  });

  it('keep their own name apart from one another project left in the folder of the first Save', async () => {
    const bridge = await unsaved({ 'draft.json': snapshot('draft', 0.75) });
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    expect(await listed(bridge)).toEqual(['draft', 'draft (2)']);
    expect(await inActions(bridge)).toEqual(['draft', 'draft (2)']);
    await call(bridge, 'snapshot_restore', { name: 'draft (2)' });
    expect(await bridge.kickVolume()).toBe(0.25);
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.75);
  });

  // REAPER keeps what a project stores when it is saved under another name, so both files have the same id
  it('are not touched by what a copy made with Save As does with the same name', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    for (const name of ['a', 'b', 'c']) await call(bridge, 'snapshot_save', { name });
    await firstSave(bridge);
    await firstSave(bridge, '/reaper/v2/song_v2.rpp');
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'a' });
    await call(bridge, 'snapshot_edit', { name: 'b', newName: 'b2' });
    await call(bridge, 'snapshot_delete', { name: 'c' });
    expect(await listed(bridge)).toEqual(['a', 'b2']);

    await firstSave(bridge);
    expect(await listed(bridge)).toEqual(['a', 'b', 'c']);
    for (const name of ['a', 'b', 'c']) {
      await setKick(bridge, 1);
      await call(bridge, 'snapshot_restore', { name });
      expect(await bridge.kickVolume(), name).toBe(0.25);
    }
  });

  const openTemplate = (b: Bridge) => b.lua(`
    song = project
    project = { file = "", ext = {} }
    for k, v in pairs(song.ext) do project.ext[k] = v end
  `);

  it('are not shared with a project made from a template of the saved project', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    expect(await listed(bridge)).toEqual(['draft']);

    await openTemplate(bridge);
    expect(await listed(bridge)).toEqual([]);
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    expect(await listed(bridge)).toEqual(['draft']);
    await firstSave(bridge, '/reaper/other/b.rpp');
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.75);
  });

  it('stay out of a template project saved before it creates any snapshots', async () => {
    const bridge = await unsaved();
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    expect(await listed(bridge)).toEqual(['draft']);
    await openTemplate(bridge);
    expect(await listed(bridge)).toEqual([]);
    await firstSave(bridge, '/reaper/other/b.rpp');
    expect(await inActions(bridge)).toEqual([]);
    expect(await listed(bridge)).toEqual([]);
    expect(await bridge.response(await bridge.send('snapshot_restore', { name: 'draft' }))).toMatchObject({ success: false });
  });

  it('protect the source for Save As even when writing its ownership marker fails', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    await bridge.lua(`
      original_open = io.open
      io.open = function(path, mode)
        if mode and mode:find("w") and path:match("/adopted$") then return nil, "Permission denied" end
        return original_open(path, mode)
      end
    `);
    expect(await listed(bridge)).toEqual(['draft']);
    const markedComplete = () => bridge.lua(`
      for path in pairs(known) do if path:find("/adopted-", 1, true) then return true end end
      return false
    `);
    expect(await markedComplete()).toBe(false);
    expect(await bridge.response(await bridge.send('snapshot_save', { name: 'draft' }))).toMatchObject({
      success: false, error: expect.stringContaining('could not be copied'),
    });
    expect(await bridge.lua(`return (dofile("${SCRIPTS}mcp_snapshot_lib.lua").save_snapshot("draft", ""))`)).toBe(false);
    await openTemplate(bridge);
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await bridge.lua('project = song; io.open = original_open');
    expect(await inActions(bridge)).toEqual(['draft']);
    expect(await markedComplete()).toBe(true);
    await firstSave(bridge, '/reaper/v2/song_v2.rpp');
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.25);
  });

  it('replace a snapshot during the retry window without bringing the old one back', async () => {
    const bridge = await unsaved();
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    await bridge.lua(`
      original_open = io.open
      io.open = function(path, mode)
        if mode and mode:find("w") and path:find("/reaper/projects/", 1, true) then return nil, "Permission denied" end
        return original_open(path, mode)
      end
    `);
    expect(await listed(bridge)).toEqual(['draft']);
    await bridge.lua('io.open = original_open');
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    expect(await inActions(bridge)).toEqual(['draft']);
    await setKick(bridge, 1);
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.75);
  });

  it('do not come back once deleted from the saved project', async () => {
    const bridge = await unsaved();
    for (const name of ['a', 'b']) await call(bridge, 'snapshot_save', { name });
    await firstSave(bridge);
    for (const name of ['a', 'b']) await call(bridge, 'snapshot_delete', { name });
    expect(await listed(bridge)).toEqual([]);
    expect(await onPage(bridge)).toEqual([]);
  });

  it('can still be listed and restored when the project folder cannot be written', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    await setKick(bridge, 1);
    await bridge.lua(`
      local open = io.open
      io.open = function(path, mode)
        if mode and mode:find("w") and path:sub(1, 17) == "/reaper/projects/" then return nil, "Permission denied" end
        return open(path, mode)
      end
    `);
    expect(await listed(bridge)).toEqual(['draft']);
    await call(bridge, 'snapshot_restore', { name: 'draft' });
    expect(await bridge.kickVolume()).toBe(0.25);

    // The files are still the ones a Save As copy of this project would need
    for (const [type, params] of [['snapshot_delete', {}], ['snapshot_edit', { newName: 'other' }]] as const) {
      expect(await bridge.response(await bridge.send(type, { name: 'draft', ...params }))).toMatchObject({ success: false, error: expect.stringContaining('could not be copied') });
    }
    await firstSave(bridge, '/reaper/v2/song_v2.rpp');
    expect(await listed(bridge)).toEqual(['draft']);
  });

  it('do not read every file again each second while they cannot be copied', async () => {
    const bridge = await unsaved();
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    await bridge.lua(`
      local open = io.open
      tries = 0
      io.open = function(path, mode)
        if mode and mode:find("w") and path:sub(1, 17) == "/reaper/projects/" then tries = tries + 1; return nil, "Permission denied" end
        return open(path, mode)
      end
    `);
    await onPage(bridge);
    const first = await bridge.lua('return tries');
    expect(first).toBeGreaterThan(0);
    for (let i = 0; i < 5; i++) expect(await listed(bridge)).toEqual(['draft']);
    expect(await bridge.lua('return tries')).toBe(first);
  });

  it('are replaced by a save under the same name after the first Save, also from the action scripts', async () => {
    const bridge = await unsaved();
    await setKick(bridge, 0.25);
    for (const name of ['a', 'b']) await call(bridge, 'snapshot_save', { name });
    await firstSave(bridge);
    await setKick(bridge, 0.75);
    await call(bridge, 'snapshot_save', { name: 'a' });
    expect(await bridge.lua(`return dofile("${SCRIPTS}mcp_snapshot_lib.lua").save_snapshot("b", "")`)).toBe(true);
    await setKick(bridge, 1);
    for (const name of ['a', 'b']) {
      await call(bridge, 'snapshot_restore', { name });
      expect(await bridge.kickVolume()).toBe(0.75);
      await call(bridge, 'snapshot_delete', { name });
    }
    expect(await listed(bridge)).toEqual([]);
  });

  it('can be renamed and deleted after the first Save', async () => {
    const bridge = await unsaved();
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await call(bridge, 'snapshot_save', { name: 'second' });
    await firstSave(bridge);
    const refused = await bridge.response(await bridge.send('snapshot_edit', { name: 'draft', newName: 'second' }));
    expect(refused).toMatchObject({ success: false, error: expect.stringContaining('already saves') });
    await call(bridge, 'snapshot_edit', { name: 'draft', newName: 'rough mix' });
    expect(await listed(bridge)).toEqual(['rough mix', 'second']);
    await call(bridge, 'snapshot_delete', { name: 'rough mix' });
    expect(await listed(bridge)).toEqual(['second']);
  });

  it('are all gone after clearing the list, also two of the same name', async () => {
    const bridge = await unsaved({ 'draft.json': snapshot('draft', 0.75) });
    await call(bridge, 'snapshot_save', { name: 'draft' });
    await firstSave(bridge);
    await bridge.request('clear', 'all');
    expect((await bridge.published())?.result).toMatchObject({ op: 'clear', name: '2 snapshots', ok: true });
    expect(await listed(bridge)).toEqual([]);
  });

  it('keep names apart that differ only in case, where the disk does', async () => {
    const bridge = await startBridge({ 'Mix.json': snapshot('Mix'), 'mix.json': snapshot('mix') });
    expect(await listed(bridge)).toEqual(['Mix', 'mix']);
  });

  it('ignore a project whose stored id is not one, so a project file cannot point elsewhere', async () => {
    const bridge = await unsaved();
    await bridge.lua('project.ext["reaper-mcp/snapshots"] = "../../../projects"');
    const saved = await call(bridge, 'snapshot_save', { name: 'draft' });
    expect(saved['path']).not.toContain('..');
    expect(await listed(bridge)).toEqual(['draft']);
  });
});

describe('snapshots without mcp_snapshot_lib.lua next to the bridge', () => {
  it('say how to install it, and the rest of the bridge works', async () => {
    const bridge = await startBridge({}, '', LIBS.filter((lib) => lib !== 'mcp_snapshot_lib.lua'));
    for (const type of ['snapshot_list', 'snapshot_save', 'snapshot_restore', 'snapshot_delete', 'snapshot_edit']) {
      expect(await bridge.response(await bridge.send(type, { name: 'a' }))).toMatchObject({ success: false, error: expect.stringContaining('reaper-mcp setup') });
    }
    expect(await bridge.response(await bridge.send('list_tracks', {}))).toMatchObject({ success: true });
    expect((await bridge.status()).control.snapshots).toBeFalsy();
  });
});

describe('snapshot list for the status page', () => {
  it('lists each snapshot once the page asks, reading description and track count after mixerState too', async () => {
    const bridge = await startBridge({ 'mix-A.json': LEGACY_SCOPED, 'mix-B.json': PARAMS_B });
    await bridge.tick();
    expect(await bridge.published()).toBeNull(); // nothing published until the page opens the view
    expect((await bridge.status()).control.snapshots).toBe(true);

    await bridge.ping();
    const list = await bridge.published();
    expect(list).toMatchObject({ v: 1, storage: 'project' });
    expect(list?.snapshots).toEqual([
      { name: 'mix-B', description: 'Quieter kick', timestamp: 1761800100000, trackCount: 1, scoped: false, fullChunk: false },
      { name: 'mix-A', description: 'Wide chorus', timestamp: 1761800000000, trackCount: 1, scoped: true, fullChunk: true },
    ]);
  });

  it('is not republished while nothing changed, and is when the folder changes', async () => {
    const bridge = await startBridge({ 'mix-A.json': LEGACY_SCOPED });
    await bridge.ping();
    expect((await bridge.published())?.snapshots).toHaveLength(1);

    await bridge.set('MCPBridge/snapshots', null);
    await bridge.ping(2);
    await bridge.ping(2);
    expect(await bridge.published()).toBeNull();

    // Another tool (an agent, the quick-save action) adds a file while the page watches
    await engine?.doString(`local f = io.open("${SNAP_DIR}mix-B.json", "w"); f:write(${JSON.stringify(PARAMS_B)}); f:close()`);
    await bridge.ping(2);
    expect((await bridge.published())?.snapshots.map((s) => s.name)).toEqual(['mix-B', 'mix-A']);
  });
});

describe('snapshot list after an agent saves', () => {
  it('shows an agent re-saving a snapshot even when the new file is the same size', async () => {
    const bridge = await startBridge();
    await bridge.ping();
    await bridge.send('snapshot_save', { name: 'mix-C', description: 'aaaa' });
    await bridge.ping(2);
    expect((await bridge.published())?.snapshots.map((s) => s.description)).toEqual(['aaaa']);

    await bridge.send('snapshot_save', { name: 'mix-C', description: 'bbbb' });
    await bridge.ping(2);
    expect((await bridge.published())?.snapshots.map((s) => s.description)).toEqual(['bbbb']);
  });
});

describe('snapshot restore from the status page', () => {
  it('restores through the command path: logged as from the page, one undo point, marked current', async () => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    expect(await bridge.kickVolume()).toBe(1);
    const id = await bridge.request('restore', 'mix-B');

    expect(await bridge.kickVolume()).toBe(0.5);
    expect(await bridge.undo()).toEqual(["MCP: Restore snapshot 'mix-B'"]);
    const published = await bridge.published();
    expect(published?.result).toMatchObject({ id, op: 'restore', name: 'mix-B', ok: true, tracksRestored: 1 });
    expect(published?.current).toBe('mix-B');
    const { recent } = await bridge.status();
    expect(recent[0]).toMatchObject({ c: 'snapshot_restore', ok: true, src: 'page' });
  });

  it('does nothing for a request without the per-run token', async () => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    await bridge.request('restore', 'mix-B', '', 'deadbeef');
    expect(await bridge.kickVolume()).toBe(1);
    expect(await bridge.undo()).toEqual([]);
    expect((await bridge.status()).recent).toEqual([]);
    expect(await bridge.ext('MCPBridge/snap_req')).toBeNull(); // consumed, not retried
  });

  it('reports a snapshot that is not there', async () => {
    const bridge = await startBridge();
    await bridge.request('restore', 'mix-Z');
    expect((await bridge.published())?.result).toMatchObject({ ok: false, error: 'Snapshot not found: mix-Z' });
  });
});

describe('snapshot save from the status page', () => {
  it('saves name and description with the metadata ahead of mixerState, and lists it', async () => {
    const bridge = await startBridge();
    const description = 'Más brillo; 2/3 & "wide"';
    const id = await bridge.request('save', 'mix-C', description);

    const content = (await bridge.file('mix-C.json')) ?? '';
    expect(JSON.parse(content)).toMatchObject({ name: 'mix-C', description, trackCount: 1 });
    expect(content.indexOf('"description"')).toBeLessThan(content.indexOf('"mixerState"'));
    expect(content.indexOf('"trackCount"')).toBeLessThan(content.indexOf('"mixerState"'));

    const published = await bridge.published();
    expect(published?.result).toMatchObject({ id, op: 'save', name: 'mix-C', ok: true });
    expect(published?.snapshots).toEqual([expect.objectContaining({ name: 'mix-C', description, trackCount: 1, scoped: false })]);
    expect((await bridge.status()).recent[0]).toMatchObject({ c: 'snapshot_save', ok: true, src: 'page' });
  });
});

describe('snapshot requests refused by the page settings', () => {
  it.each([
    ['read-only', 'cfg_readonly', /Read-only mode is on/],
    ['paused', 'cfg_paused', /Paused by user/],
  ])('refuses restore and save while %s, changing nothing', async (_label, key, error) => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    const token = (await bridge.status()).control.token;
    await bridge.set(`MCPBridge/${key}`, '1');

    await bridge.request('restore', 'mix-B', '', token);
    expect(await bridge.kickVolume()).toBe(1);
    expect((await bridge.published())?.result).toMatchObject({ op: 'restore', ok: false, error: expect.stringMatching(error) });

    await bridge.request('save', 'mix-C', '', token);
    expect(await bridge.file('mix-C.json')).toBeNull();
    expect((await bridge.published())?.result).toMatchObject({ op: 'save', ok: false, error: expect.stringMatching(error) });
    expect(await bridge.undo()).toEqual([]);
  });
});

describe('snapshot delete and edit from the status page', () => {
  it('deletes a snapshot: logged as from the page, gone from the list', async () => {
    const bridge = await startBridge({ 'mix-A.json': LEGACY_SCOPED, 'mix-B.json': PARAMS_B });
    await bridge.ping();
    const id = await bridge.request('delete', 'mix-A');

    expect(await bridge.file('mix-A.json')).toBeNull();
    const published = await bridge.published();
    expect(published?.result).toMatchObject({ id, op: 'delete', name: 'mix-A', ok: true });
    expect(published?.snapshots.map((s) => s.name)).toEqual(['mix-B']);
    expect((await bridge.status()).recent[0]).toMatchObject({ c: 'snapshot_delete', ok: true, src: 'page' });
  });

  it('renames a snapshot and changes its description, keeping its mixer state and its place as current', async () => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    await bridge.request('restore', 'mix-B');
    const id = await bridge.requestFields('edit', ['mix-B', 'quiet kick', 'Kick down 6 dB']);

    expect(await bridge.file('mix-B.json')).toBeNull();
    const saved = JSON.parse((await bridge.file('quiet_kick.json')) ?? '{}');
    expect(saved).toMatchObject({ name: 'quiet kick', description: 'Kick down 6 dB', timestamp: 1761800100000, trackCount: 1 });
    expect(saved.mixerState.tracks[0]).toMatchObject({ name: 'Kick', volume: 0.5 });
    const published = await bridge.published();
    expect(published?.result).toMatchObject({ id, op: 'edit', name: 'quiet kick', ok: true });
    expect(published?.current).toBe('quiet kick');
    expect(published?.snapshots).toEqual([expect.objectContaining({ name: 'quiet kick', description: 'Kick down 6 dB' })]);

    // and the renamed snapshot still restores
    await bridge.request('restore', 'quiet kick');
    expect((await bridge.published())?.result).toMatchObject({ op: 'restore', ok: true, tracksRestored: 1 });
  });

  it('refuses a new name that saves to another snapshot, changing nothing', async () => {
    const bridge = await startBridge({ 'mix-A.json': LEGACY_SCOPED, 'mix-B.json': PARAMS_B });
    await bridge.requestFields('edit', ['mix-B', 'mix-A', '']);
    expect((await bridge.published())?.result).toMatchObject({ op: 'edit', ok: false, error: expect.stringContaining('already') });
    expect(JSON.parse((await bridge.file('mix-A.json')) ?? '{}')).toMatchObject({ name: 'mix-A' });
    expect(await bridge.file('mix-B.json')).not.toBeNull();
  });

  it('clears every snapshot in one request, each delete logged as from the page', async () => {
    const bridge = await startBridge({ 'mix-A.json': LEGACY_SCOPED, 'mix-B.json': PARAMS_B });
    await bridge.ping();
    const id = await bridge.requestFields('clear', ['all snapshots']);

    expect(await bridge.file('mix-A.json')).toBeNull();
    expect(await bridge.file('mix-B.json')).toBeNull();
    const published = await bridge.published();
    expect(published?.snapshots).toEqual([]);
    expect(published?.result).toMatchObject({ id, op: 'clear', name: '2 snapshots', ok: true });
    expect((await bridge.status()).recent[0]).toMatchObject({ c: 'snapshot_delete', ok: true, src: 'page' });
  });

  it('keeps every snapshot when clearing while read-only', async () => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    const token = (await bridge.status()).control.token;
    await bridge.set('MCPBridge/cfg_readonly', '1');
    await bridge.requestFields('clear', ['all snapshots'], token);
    expect(await bridge.file('mix-B.json')).not.toBeNull();
    expect((await bridge.published())?.result).toMatchObject({ op: 'clear', ok: false, error: expect.stringMatching(/Read-only mode is on/) });
  });

  it('refuses delete and edit while read-only', async () => {
    const bridge = await startBridge({ 'mix-B.json': PARAMS_B });
    const token = (await bridge.status()).control.token;
    await bridge.set('MCPBridge/cfg_readonly', '1');
    await bridge.request('delete', 'mix-B', '', token);
    await bridge.requestFields('edit', ['mix-B', 'mix-C', ''], token);
    expect(await bridge.file('mix-B.json')).not.toBeNull();
    expect((await bridge.published())?.result).toMatchObject({ op: 'edit', ok: false, error: expect.stringMatching(/Read-only mode is on/) });
  });
});

describe('snapshot actions to bind to keys', () => {
  const scripts = ['mcp_snapshot_quick_save.lua', 'mcp_snapshot_next.lua', 'mcp_snapshot_prev.lua'];
  const registered = async () => ((await engine?.doString('return table.concat(added_scripts, "|")')) as string).split('|').filter(Boolean);
  const before = (kb: string) => `
    added_scripts = {}
    reaper.AddRemoveReaScript = function(add, section, path, commit)
      if add and section == 0 and commit then added_scripts[#added_scripts + 1] = path end
      return 50000 + #added_scripts
    end
    for _, f in ipairs({ "${scripts.join('", "')}" }) do
      local fh = io.open("${SCRIPTS}" .. f, "w"); fh:write("-- script"); fh:close()
    end
    local kb = io.open("/reaper/reaper-kb.ini", "w"); kb:write(${JSON.stringify(kb)}); kb:close()
  `;

  it('registers the quick save, next and previous scripts as actions when the bridge starts', async () => {
    await startBridge({}, before('SCR 260 0 RScb8f "Custom: mcp_bridge.lua" mcp_bridge.lua\n'));
    expect(await registered()).toEqual(scripts.map((f) => SCRIPTS + f));
  });

  it('leaves scripts that are already actions alone', async () => {
    await startBridge({}, before('SCR 4 0 RSab "Custom: mcp_snapshot_next.lua" mcp_snapshot_next.lua\n'));
    expect(await registered()).toEqual([`${SCRIPTS}mcp_snapshot_quick_save.lua`, `${SCRIPTS}mcp_snapshot_prev.lua`]);
  });
});

describe('FX settings kept by an agent snapshot', () => {
  // Without fullChunk a snapshot holds each FX's parameter values, a list inside the list of FX
  const COMP = `
    local tr = api.GetTrack(0, 0)
    tr.fx = { { name = "ReaComp", enabled = true, params = { [0] = 0.2, [1] = 0.03 } } }
    api.TrackFX_GetNumParams = function() return 2 end
    api.TrackFX_GetParam = function(t, fx, p) return t.fx[fx + 1].params[p], 0, 1 end
    api.TrackFX_SetParam = function(t, fx, p, v) t.fx[fx + 1].params[p] = v; return true end
    api.TrackFX_GetEnabled = function(t, fx) return t.fx[fx + 1].enabled end
    api.TrackFX_GetOffline = function() return false end
    api.TrackFX_SetOffline = function() end
    api.TrackFX_GetPreset = function() return true, "" end
    api.GetTrackNumSends = function() return 0 end
  `;
  const params = async () => (await engine?.doString('local p = reaper.GetTrack(0, 0).fx[1].params; return p[0] .. " " .. p[1]')) as string;

  it('puts changed parameters back when the snapshot is restored', async () => {
    const bridge = await startBridge({}, COMP);
    await bridge.send('snapshot_save', { name: 'before' });
    await engine?.doString('local p = reaper.GetTrack(0, 0).fx[1].params; p[0] = 0.9; p[1] = 0.5');

    const restored = await bridge.response(await bridge.send('snapshot_restore', { name: 'before' }));
    expect(restored?.data).toMatchObject({ success: true, tracksRestored: 1 });
    expect(await params()).toBe('0.2 0.03');
  });

  it('leaves them alone when another plugin sits in that slot, and says so', async () => {
    const bridge = await startBridge({}, COMP);
    await bridge.send('snapshot_save', { name: 'before' });
    await engine?.doString('local fx = reaper.GetTrack(0, 0).fx[1]; fx.name = "ReaEQ"; fx.params[0] = 0.9');

    const restored = await bridge.response(await bridge.send('snapshot_restore', { name: 'before' }));
    expect((restored?.data?.warnings as string[]).join(' ')).toMatch(/name mismatch/);
    expect(await params()).toBe('0.9 0.03');
  });
});

describe('stretch markers kept by an agent snapshot', () => {
  const ALIGNED = `
    local tr = api.GetTrack(0, 0)
    tr.chunk = "<TRACK\\nNAME Kick\\n>\\n"
    local it = api.AddMediaItemToTrack(tr)
    it.vals = { D_POSITION = 10, D_LENGTH = 6 }
    local tk = api.AddTakeToMediaItem(it)
    api.SetTakeStretchMarker(tk, -1, 0, 0)
    api.SetTakeStretchMarker(tk, -1, 1.25, 1)
    api.SetTakeStretchMarker(tk, -1, 6, 6)
  `;
  const REALIGN = `
    local tk = reaper.GetActiveTake(reaper.GetTrackMediaItem(reaper.GetTrack(0, 0), 0))
    reaper.DeleteTakeStretchMarkers(tk, 1)
    reaper.SetTakeStretchMarker(tk, -1, 1.9, 1)
  `;

  it('puts an alignment back when the snapshot is restored', async () => {
    const bridge = await startBridge({}, ALIGNED);
    const aligned = await bridge.markers();
    const saved = await bridge.response(await bridge.send('snapshot_save', { name: 'aligned', trackIndices: [0], fullChunk: false, stretchMarkers: true }));
    expect(saved?.data).toMatchObject({ success: true, stretchMarkerItems: 1 });

    await engine?.doString(REALIGN);
    expect(await bridge.markers()).not.toBe(aligned);

    const restored = await bridge.response(await bridge.send('snapshot_restore', { name: 'aligned' }));
    expect(await bridge.markers()).toBe(aligned);
    expect(restored?.data).toMatchObject({ success: true, stretchMarkers: { restored: 1, missing: 0 } });
  });

  it('still restores them when REAPER refuses a track chunk, and says what happened', async () => {
    const bridge = await startBridge({}, `${ALIGNED}\nreaper.SetTrackStateChunk = function() return false end`);
    const aligned = await bridge.markers();
    await bridge.send('snapshot_save', { name: 'aligned', trackIndices: [0], stretchMarkers: true }); // scoped: exact chunks

    await engine?.doString(REALIGN);
    const restored = await bridge.response(await bridge.send('snapshot_restore', { name: 'aligned' }));

    expect(await bridge.markers()).toBe(aligned);
    expect(restored?.success).toBe(true);
    expect(restored?.data).toMatchObject({ tracksRestored: 0, stretchMarkers: { restored: 1 } });
    expect((restored?.data?.warnings as string[]).join(' ')).toMatch(/Kick.*refused.*stretch markers are restored separately/);
  });

  it('leaves the markers alone when the snapshot holds none, or when asked not to restore them', async () => {
    const bridge = await startBridge({}, ALIGNED);
    await bridge.send('snapshot_save', { name: 'plain', trackIndices: [0], fullChunk: false });
    await bridge.send('snapshot_save', { name: 'aligned', trackIndices: [0], fullChunk: false, stretchMarkers: true });
    await engine?.doString(REALIGN);
    const realigned = await bridge.markers();

    await bridge.send('snapshot_restore', { name: 'plain' });
    expect(await bridge.markers()).toBe(realigned);
    await bridge.send('snapshot_restore', { name: 'aligned', restoreStretchMarkers: false });
    expect(await bridge.markers()).toBe(realigned);
  });
});

describe('snapshots of the whole mix', () => {
  // A master and a Kick track, each with one FX of 1600 parameters. As in REAPER, a track's chunk holds
  // its volume, pan and FX, but the master's chunk does not hold its mute.
  const BIG = `
    local master = api.GetMasterTrack(0)
    local tr = api.GetTrack(0, 0)
    for _, t in ipairs({ master, tr }) do
      local params = {}
      for p = 0, 1599 do params[p] = p / 10000 end
      t.fx = { { name = "Big", enabled = true, params = params } }
      t.vals.D_VOL, t.vals.D_PAN, t.vals.B_MUTE = 1, 0, 0
    end
    api.TrackFX_GetNumParams = function(t, fx) return 1600 end
    api.TrackFX_GetParam = function(t, fx, p) return t.fx[fx + 1].params[p], 0, 1 end
    api.TrackFX_GetEnabled = function(t, fx) return t.fx[fx + 1].enabled end
    api.TrackFX_GetOffline = function() return false end
    api.TrackFX_SetOffline = function() end
    api.TrackFX_GetPreset = function() return true, "" end
    local chunks = {}
    api.GetTrackStateChunk = function(t)
      local c = { vals = {}, enabled = t.fx[1].enabled, params = {} }
      for k, v in pairs(t.vals) do c.vals[k] = v end
      for k, v in pairs(t.fx[1].params) do c.params[k] = v end
      chunks[#chunks + 1] = c
      return true, "<TRACK " .. #chunks
    end
    api.SetTrackStateChunk = function(t, text)
      local c = chunks[tonumber(text:match("%d+"))]
      for k, v in pairs(c.vals) do
        if not (k == "B_MUTE" and t == master) then t.vals[k] = v end
      end
      t.fx[1].enabled = c.enabled
      for k, v in pairs(c.params) do t.fx[1].params[k] = v end
      return true
    end
  `;
  type Bridge = Awaited<ReturnType<typeof startBridge>>;
  const LIB = `dofile("${SCRIPTS}mcp_snapshot_lib.lua")`;
  const big = () => startBridge({}, BIG);
  const call = async (b: Bridge, type: string, params: Record<string, unknown> = {}) => {
    const reply = await b.response(await b.send(type, params));
    expect(reply, type).toMatchObject({ success: true });
    return reply?.data as Record<string, unknown>;
  };
  const state = (b: Bridge) => b.lua(`
    local out = {}
    for _, t in ipairs({ reaper.GetMasterTrack(0), reaper.GetTrack(0, 0) }) do
      out[#out + 1] = table.concat({ t.vals.D_VOL, t.vals.B_MUTE, tostring(t.fx[1].enabled), t.fx[1].params[3], t.fx[1].params[1200] }, " ")
    end
    return table.concat(out, " | ")
  `) as Promise<string>;
  const change = (b: Bridge) => b.lua(`
    for _, t in ipairs({ reaper.GetMasterTrack(0), reaper.GetTrack(0, 0) }) do
      t.vals.D_VOL, t.vals.B_MUTE, t.fx[1].enabled = 0.5, 1, false
      t.fx[1].params[3], t.fx[1].params[1200] = 0.9, 0.8
    end
  `);
  const bridgeSave = (fullChunk: boolean) => async (b: Bridge) => void (await call(b, 'snapshot_save', { name: 's', fullChunk }));
  const actionSave = async (b: Bridge) => void (await b.lua(`assert(${LIB}.save_snapshot("s", ""))`));
  const bridgeRestore = async (b: Bridge) => void (await call(b, 'snapshot_restore', { name: 's' }));
  const actionRestore = async (b: Bridge) => void (await b.lua(`
    local lib = ${LIB}
    assert(lib.restore_snapshot(lib.load_snapshots()[1]))
  `));
  /** The values only, as a key-bound action would keep them */
  const libValueSave = async (b: Bridge) => void (await b.lua(`
    local lib = ${LIB}
    local s = lib.capture_mixer_state({ fullChunk = false })
    lib.write_file(lib.save_path("s"), '{"name":"s","timestamp":1,"mixerState":' .. lib.json_encode(s) .. '}')
  `));

  it.each([
    ['the tool, values', bridgeSave(false), bridgeRestore],
    ['the tool, chunks', bridgeSave(true), bridgeRestore],
    ['the tool, values; restored by an action', bridgeSave(false), actionRestore],
    ['the tool, chunks; restored by an action', bridgeSave(true), actionRestore],
    ['an action, chunks', actionSave, actionRestore],
    ['an action, chunks; restored by the tool', actionSave, bridgeRestore],
    ['the library, values', libValueSave, actionRestore],
  ])('brings back the master and parameters above 500 (%s)', async (_how, save, restore) => {
    const bridge = await big();
    const before = await state(bridge);
    await save(bridge);
    await change(bridge);
    await restore(bridge);
    expect(await state(bridge)).toBe(before);
  });

  it('takes -1 as the master, and leaves the master alone when the track list has no -1', async () => {
    const bridge = await big();
    const onlyMaster = await call(bridge, 'snapshot_save', { name: 'm', trackIndices: [-1], stretchMarkers: true });
    expect(onlyMaster).toMatchObject({ tracksCaptured: 0, masterCaptured: true, scoped: true, fullChunk: true });
    const onlyKick = await call(bridge, 'snapshot_save', { name: 'k', trackIndices: [0], fullChunk: false });
    expect(onlyKick).toMatchObject({ tracksCaptured: 1, masterCaptured: false });
    await change(bridge);
    const changed = (await state(bridge)).split(' | ');

    expect(await call(bridge, 'snapshot_restore', { name: 'k' })).toMatchObject({ tracksRestored: 1, masterRestored: false });
    expect((await state(bridge)).split(' | ')[0]).toBe(changed[0]);
    expect(await call(bridge, 'snapshot_restore', { name: 'm' })).toMatchObject({ tracksRestored: 0, masterRestored: true });
    expect((await state(bridge)).split(' | ')[0]).toBe('1 0 true 0.0003 0.12');
  });

  it('shows no track count on the status page for a snapshot of the master alone', async () => {
    const bridge = await big();
    await call(bridge, 'snapshot_save', { name: 'm', trackIndices: [-1] });
    await bridge.ping(2);
    expect((await bridge.published())?.snapshots[0]?.trackCount).toBeUndefined();
    await bridge.request('restore', 'm');
    const result = (await bridge.published())?.result;
    expect(result).toMatchObject({ ok: true });
    expect(result?.tracksRestored).toBeUndefined();
  });

  it('keeps every parameter unless the caller sets a limit, and says what a limit left out', async () => {
    const bridge = await big();
    const all = await call(bridge, 'snapshot_save', { name: 'all' });
    expect(all).not.toHaveProperty('paramsLeftOut');
    const kept = JSON.parse((await bridge.file('all.json')) ?? '{}');
    expect(kept.trackCount).toBe(1);
    expect(kept.mixerState.tracks[0].fx[0].params).toHaveLength(1600);
    expect(kept.mixerState.master.fx[0].params).toHaveLength(1600);

    const cut = await call(bridge, 'snapshot_save', { name: 'cut', maxParamsPerFx: 1000 });
    expect(cut['paramsLeftOut']).toEqual([
      { trackIndex: -1, trackName: 'MASTER', fxIndex: 0, fxName: 'Big', saved: 1000, leftOut: 600 },
      { trackIndex: 0, trackName: 'Kick', fxIndex: 0, fxName: 'Big', saved: 1000, leftOut: 600 },
    ]);
    expect(await call(bridge, 'snapshot_save', { name: 'none', includeFxParams: false, maxParamsPerFx: 1 })).not.toHaveProperty('paramsLeftOut');
  });

  it.each([['the tool', bridgeRestore], ['an action', actionRestore]])('writes only the parameters that differ (%s)', async (_who, restore) => {
    const bridge = await big();
    await bridgeSave(false)(bridge);
    await bridge.lua(`
      reaper.GetTrack(0, 0).fx[1].params[7] = 0.9
      local m = reaper.GetMasterTrack(0).fx[1].params
      m[2], m[1599] = 0.9, 0.8
    `);
    await bridge.lua('writes_before = #reaper.log');
    await restore(bridge);
    expect(await bridge.lua(`
      local n = 0
      for i = writes_before + 1, #reaper.log do if reaper.log[i] == "fx_param" then n = n + 1 end end
      return n
    `)).toBe(3);
  });

  // A mode switch can reset other parameters when it is written
  it('writes a parameter that an earlier write moved', async () => {
    const bridge = await big();
    await bridgeSave(false)(bridge);
    await bridge.lua(`
      reaper.GetTrack(0, 0).fx[1].params[900] = 0.9
      local set = reaper.TrackFX_SetParam
      reaper.TrackFX_SetParam = function(t, fx, p, v)
        if p == 900 then t.fx[fx + 1].params[5] = 0.7 end
        return set(t, fx, p, v)
      end
    `);
    await bridgeRestore(bridge);
    expect(await bridge.lua('return reaper.GetTrack(0, 0).fx[1].params[5]')).toBe(0.0005);
  });

  it.each([['the tool', bridgeRestore], ['an action', actionRestore]])('leaves the master alone for a file from an earlier version (%s)', async (_who, restore) => {
    const bridge = await startBridge({ 's.json': PARAMS_B.replace('mix-B', 's') }, BIG);
    await change(bridge);
    const master = (await state(bridge)).split(' | ')[0];
    await restore(bridge);
    expect((await state(bridge)).split(' | ')[0]).toBe(master);
    expect(await bridge.kickVolume()).toBe(0.5);
  });

  it('keeps the master when a snapshot is renamed', async () => {
    const bridge = await big();
    await call(bridge, 'snapshot_save', { name: 's' });
    await call(bridge, 'snapshot_edit', { name: 's', newName: 't' });
    await change(bridge);
    expect(await call(bridge, 'snapshot_restore', { name: 't' })).toMatchObject({ masterRestored: true });
  });
});

// Surge Master refuses a whole set of values when one of them is a readout, and REAPER does not tell
// scripts which parameters are readouts. Seen live; so its state is kept and put back instead.
describe('snapshots of Surge Master', () => {
  const SURGE = `
    local m = api.GetMasterTrack(0)
    m.fx = { { name = "CLAP: Surge Master (Surge Master)", enabled = true, params = { [0] = 1, [1] = 0.5, [2] = 0, [3] = 1, [4] = 0 } } }
    api.TrackFX_GetNumParams = function() return 5 end -- a readout, a setting, then REAPER's bypass, wet and delta
    api.TrackFX_GetParam = function(t, fx, p) return t.fx[fx + 1].params[p], 0, 1 end
    api.TrackFX_SetParam = function(t, fx, p, v)
      if p < 2 then refused = (refused or 0) + 1 else t.fx[fx + 1].params[p] = v end
      return true
    end
    api.TrackFX_GetEnabled = function(t, fx) return t.fx[fx + 1].enabled end
    api.TrackFX_GetOffline = function() return false end
    api.TrackFX_SetOffline = function() end
    api.TrackFX_GetPreset = function() return true, "" end
    api.TrackFX_GetNamedConfigParm = function(t, fx, key)
      if key == "fx_ident" then return true, "com.surgemaster.master" end
      if key == "clap_chunk" then return true, "state:" .. t.fx[fx + 1].params[1] end
      return false, ""
    end
    api.TrackFX_SetNamedConfigParm = function(t, fx, key, text)
      if key ~= "clap_chunk" then return false end
      loads = (loads or 0) + 1
      t.fx[fx + 1].params[1] = tonumber(text:match("state:(.*)"))
      return true
    end
  `;
  const change = 'local p = reaper.GetMasterTrack(0).fx[1].params; p[0], p[1], p[3] = 2, 0.9, 0.3';
  const values = 'local p = reaper.GetMasterTrack(0).fx[1].params; return p[1] .. " " .. p[3]';
  const save = (b: Awaited<ReturnType<typeof startBridge>>, who: string) => who === 'the tool'
    ? b.send('snapshot_save', { name: 's' })
    : b.lua(`
        local lib = dofile("${SCRIPTS}mcp_snapshot_lib.lua")
        local s = lib.capture_mixer_state({ fullChunk = false })
        lib.write_file(lib.save_path("s"), '{"name":"s","timestamp":1,"mixerState":' .. lib.json_encode(s) .. '}')
      `);

  it.each([
    ['the tool', 'the tool'], ['the tool', 'an action'], ['the library', 'the tool'],
  ])('puts its settings back without writing its parameters (saved by %s, restored by %s)', async (saver, restorer) => {
    const bridge = await startBridge({}, SURGE);
    await save(bridge, saver);
    await bridge.lua(change);
    if (restorer === 'the tool') await bridge.send('snapshot_restore', { name: 's' });
    else await bridge.lua(`local lib = dofile("${SCRIPTS}mcp_snapshot_lib.lua"); assert(lib.restore_snapshot(lib.load_snapshots()[1]))`);
    expect(await bridge.lua(values)).toBe('0.5 1');
    expect(await bridge.lua('return refused')).toBeNull();

    // Nothing differs any more: its state is not loaded again
    const loads = await bridge.lua('return loads');
    await bridge.send('snapshot_restore', { name: 's' });
    expect(await bridge.lua('return loads')).toBe(loads);
  });
});

describe('snapshot restore on plug-ins that changed, wait or cannot be read', () => {
  // Master plug-ins with 3 parameters of their own and then REAPER's bypass, wet and delta; an offline one shows
  // only those three. A CLAP plug-in that is not running keeps a written value waiting until flush().
  const RACK = `
    local m = api.GetMasterTrack(0)
    function plugin(name)
      local p = {}
      for i = 0, 5 do p[i] = i / 10 end
      return { name = name, enabled = true, offline = false, params = p }
    end
    m.fx = { plugin("A"), plugin("B") }
    m.vals.I_FXEN = 1
    audio, run_stopped, fx_type, queue = 1, "1", "CLAP", {}
    local function at(f, p) return f.offline and p + #f.params - 2 or p end
    api.TrackFX_GetNumParams = function(t, i) local f = t.fx[i + 1]; return f.offline and 3 or #f.params + 1 end
    api.TrackFX_GetParam = function(t, i, p) local f = t.fx[i + 1]; return f.params[at(f, p)], 0, 1 end
    api.TrackFX_SetParam = function(t, i, p, v)
      local f = t.fx[i + 1]
      local function set() f.params[at(f, p)] = v end
      reaper.log[#reaper.log + 1] = "fx_param"
      -- Values reach the plug-in in the order they were written
      if fx_type == "CLAP" and (#queue > 0 or not (audio == 1 and run_stopped == "1" and f.enabled and t.vals.I_FXEN == 1)) then
        queue[#queue + 1] = set
      else set() end
      return true
    end
    function flush() for _, set in ipairs(queue) do set() end; queue = {} end
    api.TrackFX_GetEnabled = function(t, i) return t.fx[i + 1].enabled end
    api.TrackFX_GetOffline = function(t, i) return t.fx[i + 1].offline end
    api.TrackFX_SetOffline = function(t, i, on) t.fx[i + 1].offline = on end
    api.TrackFX_GetPreset = function() return true, "" end
    api.TrackFX_GetNamedConfigParm = function(t, i, key) if key == "fx_type" then return true, fx_type end return false, "" end
    api.Audio_IsRunning = function() return audio end
    api.get_config_var_string = function() return true, run_stopped end
  `;
  type Bridge = Awaited<ReturnType<typeof startBridge>>;
  const LIB = `dofile("${SCRIPTS}mcp_snapshot_lib.lua")`;
  const rack = () => startBridge({}, RACK);
  const save = async (b: Bridge) => (await b.response(await b.send('snapshot_save', { name: 's', fullChunk: false })))?.data ?? {};
  /** Restores by the tool or by a key-bound action; the warnings either gives */
  const restore = async (b: Bridge, who: string): Promise<string> => {
    if (who === 'the tool') {
      const reply = await b.response(await b.send('snapshot_restore', { name: 's' }));
      expect(reply).toMatchObject({ success: true });
      return ((reply?.data?.['warnings'] as string[] | undefined) ?? []).join(' | ');
    }
    return (await b.lua(`
      local lib = ${LIB}
      local ok, err, _, warnings = lib.restore_snapshot(lib.load_snapshots()[1])
      assert(ok, err)
      return table.concat(warnings or {}, " | ")
    `)) as string;
  };
  const values = (b: Bridge, fx = 1) => b.lua(`
    local p = reaper.GetMasterTrack(0).fx[${fx}].params
    return table.concat({ p[0], p[1], p[2], p[3], p[4], p[5] }, " ")
  `);
  const SAVED = '0.0 0.1 0.2 0.3 0.4 0.5';
  const WHO = ['the tool', 'an action'];
  const set = (b: Bridge, p: number, v: number) => b.lua(`reaper.TrackFX_SetParam(reaper.GetMasterTrack(0), 0, ${p}, ${v})`);

  it.each([
    ['the audio device is closed', 'audio = 0'],
    ['REAPER runs no effects while stopped', 'run_stopped = "0"'],
    ['the plug-in is bypassed', 'reaper.GetMasterTrack(0).fx[1].enabled = false'],
    ['the FX chain is off', 'reaper.GetMasterTrack(0).vals.I_FXEN = 0'],
  ])('beats a value that still waits when %s', async (_why, stop) => {
    for (const who of WHO) {
      const bridge = await rack();
      await save(bridge);
      await bridge.lua(stop);
      await set(bridge, 1, 0.9);
      await restore(bridge, who);
      await bridge.lua('flush()');
      expect(await values(bridge), who).toBe(SAVED);
      engine?.global.close();
      engine = undefined;
    }
  });

  it('writes only what differs on a CLAP plug-in that is running', async () => {
    const bridge = await rack();
    await save(bridge);
    await set(bridge, 1, 0.9);
    await bridge.lua('writes_before = #reaper.log');
    await restore(bridge, 'the tool');
    expect(await bridge.lua(`
      local n = 0
      for i = writes_before + 1, #reaper.log do if reaper.log[i] == "fx_param" then n = n + 1 end end
      return n
    `)).toBe(1);
  });

  it.each(WHO)("puts REAPER's bypass, wet and delta back on a plug-in that has more parameters now (%s)", async (who) => {
    const bridge = await rack();
    await save(bridge);
    // A new version of A: one more parameter of its own, ahead of REAPER's three
    await bridge.lua('reaper.GetMasterTrack(0).fx[1].params = { [0] = 0.9, 0.1, 0.2, 0.7, 0.9, 0.9, 0.9 }');
    const warnings = await restore(bridge, who);
    expect(await bridge.lua('local p = reaper.GetMasterTrack(0).fx[1].params; return table.concat({ p[0], p[1], p[2], p[3], p[4], p[5], p[6] }, " ")'))
      .toBe('0.0 0.1 0.2 0.7 0.3 0.4 0.5');
    expect(warnings).toMatch(/Master FX 0: 7 parameters now, 6 when saved/);
  });

  it.each(WHO)('keeps the places of values that could not be read (%s)', async (who) => {
    const bridge = await rack();
    await bridge.lua('reaper.GetMasterTrack(0).fx[1].params[1] = 0/0');
    await save(bridge);
    await bridge.lua('local p = reaper.GetMasterTrack(0).fx[1].params; p[1], p[2], p[4] = 0.9, 0.9, 0/0');
    const warnings = await restore(bridge, who);
    expect(await values(bridge)).toBe('0.0 0.9 0.2 0.3 0.4 0.5');
    expect(warnings).toMatch(/Master FX 0: 1 parameter/);
  });

  it('says which plug-ins were offline, so that only their switches are kept', async () => {
    const bridge = await rack();
    await bridge.lua('reaper.GetMasterTrack(0).fx[2].offline = true');
    expect((await save(bridge))['offlineFx']).toEqual([{ trackIndex: -1, trackName: 'MASTER', fxIndex: 1, fxName: 'B' }]);
    await bridge.lua('local f = reaper.GetMasterTrack(0).fx[2]; f.offline = false; f.params[0] = 0.9; f.params[4] = 0.9');
    for (const who of WHO) {
      expect(await restore(bridge, who)).toMatch(/Master FX 1: was offline when saved/);
      expect(await values(bridge, 2)).toBe('0.9 0.1 0.2 0.3 0.4 0.5');
    }
  });

  it.each(WHO)('leaves a plug-in alone that is not the one saved at that place, and names a missing one (%s)', async (who) => {
    const bridge = await rack();
    await bridge.lua('reaper.GetMasterTrack(0).fx[1].enabled = false');
    await save(bridge);
    await bridge.lua('local t = reaper.GetMasterTrack(0); t.fx = { t.fx[2] }');
    const warnings = await restore(bridge, who);
    expect(await bridge.lua('return reaper.GetMasterTrack(0).fx[1].enabled')).toBe(true);
    expect(warnings).toMatch(/Master FX 0: name mismatch \('B' vs 'A'\), left as it is/);
    expect(warnings).toMatch(/Master FX 1: 'B' is not there/);
  });
});
