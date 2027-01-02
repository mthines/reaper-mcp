/**
 * The whole mcp_bridge.lua, run in real Lua 5.4 (wasmoon) against the fake
 * ReaScript API, driven only through its file-IPC contract: write
 * command_{id}.json + _notify, let one defer tick run, read response_{id}.json.
 * Nothing here reaches into the bridge's internals, so tests survive refactors.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory, type LuaEngine } from 'wasmoon';

const REAPER_DIR = join(__dirname, '../../../reaper');
const FAKE_SRC = readFileSync(join(__dirname, '__fixtures__/fake_reaper.lua'), 'utf8');
const SCRIPTS = '/reaper/Scripts/';
const BRIDGE_DIR = `${SCRIPTS}mcp_bridge_data/`;
const LIBS = ['mcp_plan_lib.lua', 'mcp_actions_lib.lua', 'mcp_tracks_lib.lua', 'mcp_project_lib.lua', 'mcp_items_lib.lua', 'mcp_envelopes_lib.lua', 'mcp_edit_views_lib.lua', 'mcp_navigator_lib.lua', 'mcp_remote_lib.lua', 'mcp_render_lib.lua'];

interface BridgeResponse {
  id: string;
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

interface Bridge {
  send(type: string, params?: Record<string, unknown>): Promise<BridgeResponse>;
  /** Run Lua against the booted bridge: stub an API on `reaper` or read fake state back. */
  lua(code: string): Promise<unknown>;
}

let engine: LuaEngine | undefined;

afterEach(() => {
  engine?.global.close();
  engine = undefined;
});

/**
 * Boot the bridge against a fake REAPER. `spec` is a Lua table literal for
 * new_fake{}; `playState` is GetPlayState()'s bitmask (1 play, 2 pause, 4 record).
 */
async function startBridge(spec = '{}', playState = 0): Promise<Bridge> {
  const factory = new LuaFactory();
  await factory.mountFile(`${SCRIPTS}mcp_bridge.lua`, readFileSync(join(REAPER_DIR, 'mcp_bridge.lua'), 'utf8'));
  for (const lib of LIBS) await factory.mountFile(SCRIPTS + lib, readFileSync(join(REAPER_DIR, lib), 'utf8'));
  await factory.mountFile(`${BRIDGE_DIR}.keep`, '');

  const lua = await factory.createEngine();
  engine = lua;
  await lua.doString(FAKE_SRC);
  await lua.doString(`
    local api = new_fake(${spec})
    api.GetResourcePath = function() return "/reaper" end
    api.GetPlayState = function() return ${playState} end
    api.GetPlayPosition = function() return api.GetCursorPosition() end
    api.GetProjectPath = function() return "/reaper/projects" end
    api.get_ini_file = function() return "/reaper/reaper.ini" end -- absent: no web UI, no window
    api.time_precise = os.clock
    api.defer = function(fn) next_tick = fn end
    -- Any API the scenario doesn't care about (ExtState, console, atexit, ...) is a no-op.
    reaper = setmetatable(api, { __index = function() return function() end end })
    dofile("${SCRIPTS}mcp_bridge.lua")
  `);

  let seq = 0;
  return {
    async send(type, params = {}) {
      const id = `t${++seq}`;
      const command = JSON.stringify({ id, type, params });
      lua.global.set('CMD', command);
      const response: string | null = await lua.doString(`
        local f = assert(io.open("${BRIDGE_DIR}command_${id}.json", "w")); f:write(CMD); f:close()
        f = assert(io.open("${BRIDGE_DIR}_notify", "w")); f:write("${id}\\n"); f:close()
        next_tick()
        f = io.open("${BRIDGE_DIR}response_${id}.json", "r")
        if not f then return nil end
        local body = f:read("a"); f:close()
        return body
      `);
      expect(response, `bridge answered ${type}`).toBeTruthy();
      return JSON.parse(response as string) as BridgeResponse;
    },
    lua: (code) => lua.doString(code),
  };
}

/** A 4 s project the phone's server can read and render; a render writes the file its settings name */
const SONG_A = `
  project = "song A"
  reaper.EnumProjects = function(i) if i < 1 then return project, project end end
  reaper.GetProjectStateChangeCount = function() return 7 end
  reaper.GetSet_LoopTimeRange = function() return 0, 0 end
  reaper.GetSetRepeat = function() return 0 end
  reaper.GetProjectLength = function() return 4 end
  reaper.GetProjectTimeOffset = function() return 0 end
  reaper.format_timestr_pos = function() return "1.1.00" end
  reaper.EnumProjectMarkers3 = function() return 0 end
  reaper.TimeMap_GetMeasureInfo = function(_, i) return i * 2.0, 0, 0, 4 end
  local set = {}
  reaper.GetTempPath = function() return "/reaper/" end
  reaper.GetSetProjectInfo = function(_, k, v, w) if w then set[k] = v end return set[k] or 0 end
  reaper.GetSetProjectInfo_String = function(_, k, v, w) if w then set[k] = v end return true, set[k] or "" end
  reaper.Main_OnCommand = function(id)
    if id ~= 42230 then return end
    local f = assert(io.open(set.RENDER_FILE .. set.RENDER_PATTERN .. ".wav", "w")); f:write("RIFF"); f:close()
    rendered_to = set.RENDER_ENDPOS
  end
`;

describe('mcp_bridge.lua over file IPC', () => {
  it('answers each command with a response carrying the same id', async () => {
    const bridge = await startBridge();
    const res = await bridge.send('get_project_info');
    expect(res).toMatchObject({ id: 't1', success: true });
  });

  it('tells the phone’s server which open project it speaks of, also when both have the same change count', async () => {
    const bridge = await startBridge();
    await bridge.lua(SONG_A);
    const asked = [['_navigator_state'], ['_navigator_feed'], ['_navigator_transport', { action: 'repeat', on: true }], ['_navigator_render']] as const;
    const changes = async () => {
      const all: unknown[] = [];
      for (const [type, params] of asked) {
        const res = await bridge.send(type, params);
        expect(res.success, res.error).toBe(true);
        all.push(res.data?.['changes']);
      }
      expect(new Set(all).size).toBe(1); // the page and the mix compare them with each other
      return all[0];
    };
    const first = await changes();
    await bridge.lua('project = "song B"');
    expect(await changes()).not.toBe(first);
  });

  it('renders the phone’s mix to the length of the project that is open by then', async () => {
    const bridge = await startBridge();
    await bridge.lua(SONG_A);
    expect((await bridge.send('_navigator_feed')).data).toMatchObject({ length: 4 });
    await bridge.lua('project, reaper.GetProjectLength = "song B", function() return 9 end');
    expect((await bridge.send('_navigator_render')).data).toMatchObject({ length: 9 });
    expect(await bridge.lua('return rendered_to')).toBe(9);
  });

  it('renders nothing for the length of the project being zero', async () => {
    const bridge = await startBridge();
    await bridge.lua(SONG_A);
    await bridge.lua('reaper.GetProjectLength = function() return 0 end');
    expect((await bridge.send('_navigator_render')).data).toEqual({ length: 0, changes: (await bridge.send('_navigator_state')).data?.['changes'] });
    expect(await bridge.lua('return rendered_to')).toBeNull();
  });

  it('reads and writes the bridge’s own values for the phone’s bridge page, whatever the text holds', async () => {
    const bridge = await startBridge();
    await bridge.lua(`
      ext = {}
      reaper.SetExtState = function(section, key, value, persist) ext[section .. "/" .. key] = value .. (persist and " kept" or "") end
      reaper.GetExtState = function(section, key) return ext[section .. "/" .. key] or "" end
    `);
    const text = String.raw`{"flags":["a]b","c}d"],"path":"C:\\x \"Ö\""}`;
    const res = await bridge.send('_page_values', { ops: [{ set: 'flags', value: text }, { set: 'cfg', value: '1', persist: true }, { get: 'flags' }, { get: 'cfg' }] });
    expect(res.data, res.error).toEqual({ values: [{ key: 'flags', value: text }, { key: 'cfg', value: '1 kept' }] });
    expect(await bridge.send('_page_values', { ops: 'not a list' })).toMatchObject({ success: false });
  });

  // Seen live (REAPER 7.86): I_CUSTOMCOLOR reads 16576 on a track whose color was never set; only the 0x1000000 bit says it is in use
  it('list_tracks and get_track_properties report color 0 for a track without a custom color', async () => {
    const bridge = await startBridge('{ tracks = { { name = "Plain" }, { name = "Red" } } }');
    await bridge.lua(`
      local get = reaper.GetMediaTrackInfo_Value
      reaper.GetMediaTrackInfo_Value = function(tr, k)
        if k ~= "I_CUSTOMCOLOR" then return get(tr, k) end
        return tr == reaper.GetTrack(0, 0) and 16576.0 or (0x1000000 | 255) + 0.0
      end
    `);
    const list = (await bridge.send('list_tracks')).data as unknown as { color: number }[];
    expect(list.map((t) => t.color)).toEqual([0, 0x10000ff]);
    expect((await bridge.send('get_track_properties', { trackIndex: 0 })).data).toMatchObject({ color: 0 });
    expect((await bridge.send('get_track_properties', { trackIndex: 1 })).data).toMatchObject({ color: 0x10000ff });
  });

  it('list_tracks and get_track_properties report what set_track_property wrote to phase, recordArm and input', async () => {
    const bridge = await startBridge('{ tracks = { { name = "Snare Top" }, { name = "Snare Bottom" } } }');
    await bridge.send('set_track_property', { trackIndex: 0, property: 'input', value: -1 });
    await bridge.send('set_track_property', { trackIndex: 1, property: 'phase', value: 1 });
    await bridge.send('set_track_property', { trackIndex: 1, property: 'recordArm', value: 1 });
    await bridge.send('set_track_property', { trackIndex: 1, property: 'input', value: 3 });
    const top = { phase: false, recordArm: false, inputChannel: -1 };
    const bottom = { phase: true, recordArm: true, inputChannel: 3 };
    expect((await bridge.send('list_tracks')).data).toMatchObject([top, bottom]);
    expect((await bridge.send('get_track_properties', { trackIndex: 0 })).data).toMatchObject(top);
    expect((await bridge.send('get_track_properties', { trackIndex: 1 })).data).toMatchObject(bottom);
  });

  it('rejects an unknown command type without crashing the loop', async () => {
    const bridge = await startBridge();
    const bad = await bridge.send('no_such_command');
    expect(bad.success).toBe(false);
    expect(bad.error).toMatch(/unknown command type/i);

    const next = await bridge.send('get_project_info');
    expect(next.success).toBe(true);
  });

  // Parameter names and display texts as REAPER 7.86 gives them for a new ReaEQ
  it('analyze_fx lists every enabled ReaEQ band, shelves and passes included', async () => {
    const bridge = await startBridge('{ tracks = { { name = "Vox", fx = { "VST: ReaEQ (Cockos)" } } } }');
    await bridge.lua(`
      local P = {
        { "Freq-Low Shelf", "100.0" }, { "Gain-Low Shelf", "-3.0" }, { "BW-Low Shelf", "0.80" },
        { "Freq-Band 2", "300.0" }, { "Gain-Band 2", "0.0" }, { "BW-Band 2", "2.00" },
        { "Freq-High Shelf 3", "5000.0" }, { "Gain-High Shelf 3", "2.0" }, { "BW-High Shelf 3", "0.80" },
        { "Freq-High Pass 4", "107.4" }, { "Gain-High Pass 4", "0.0" }, { "BW-High Pass 4", "2.00" },
        { "Global Gain", "0.0" },
      }
      reaper.TrackFX_GetNumParams = function() return #P end
      reaper.TrackFX_GetParamName = function(tr, fx, p) return true, P[p + 1][1] end
      reaper.TrackFX_GetParam = function() return 0.25, 0, 1 end
      reaper.TrackFX_GetFormattedParamValue = function(tr, fx, p) return true, P[p + 1][2] end
      reaper.TrackFX_GetPreset = function() return true, "" end
      reaper.TrackFX_GetNamedConfigParm = function(tr, fx, key) -- the second band is switched off
        if key:find("^BANDENABLED") then return true, key == "BANDENABLED1" and "0" or "1" end
        return false, ""
      end
    `);
    const res = await bridge.send('analyze_fx', { trackIndex: 0, fxIndex: 0 });
    expect(res.success, res.error).toBe(true);
    const band = (bandIndex: number, shape: string, frequency: string, gain: string, bw: string) =>
      ({ bandIndex, enabled: true, shape, frequency, gain, q: `${bw} oct (bandwidth)`, paramIndices: [0, 1, 2].map((i) => bandIndex * 3 + i) });
    expect(res.data?.eqBands).toEqual([
      band(0, 'Low Shelf', '100.0', '-3.0', '0.80'),
      band(2, 'High Shelf', '5000.0', '2.0', '0.80'),
      band(3, 'High Pass', '107.4', '0.0', '2.00'),
    ]);
    expect((res.data?.notableParams as Array<{ name: string }>).map((p) => p.name)).toEqual(['Global Gain']);
  });

  // A plugin built like a channel strip with over 1,000 parameters: modules and bands with a switch each, named choices
  describe('a large plugin with modules', () => {
    const RACK = `
      local P = {
        { "Gain dB", -3, -12, 12 }, { "Equalizer included", 1, 0, 1 }, { "Equalizer Bank 0 Band 1 enabled", 1, 0, 1 },
        { "Equalizer Bank 0 Band 1 shape", 0, 0, 2 }, { "Equalizer Bank 0 Band 1 gain", 4, -30, 30 },
        { "Equalizer Bank 0 Band 2 enabled", 0, 0, 1 }, { "Equalizer Bank 0 Band 2 gain", 5, -30, 30 },
        { "Clarity included", 0, 0, 1 }, { "Clarity amount", 50, 0, 100 }, { "Clarity Bank 0 tilt", 1, 0, 2 },
        { "Limiter bypass", 1, 0, 1 }, { "Limiter ceiling", -1, -20, 0 },
        { "Imager soft_bypass", 1, 0, 1 }, { "Imager Bank 0 width", 1.2, 0, 2 }, { "Tape bank1_bypass", 1, 0, 1 }, { "Tape Bank 1 drive", 3, 0, 9 },
        { "Dynamics comp.enabled", 0, 0, 1 }, { "Dynamics comp_ratio", 4, 1, 9 }, { "Dynamics threshold_hold", 2, 0, 9 },
      }
      local TEXT = { [3] = { [0] = "Bell", "Low Shelf", "High Pass" } }
      for i, p in ipairs(P) do if p[3] == 0 and p[4] == 1 then TEXT[i - 1] = { [0] = "Off", "On" } end end
      local function text(p, v) return TEXT[p] and TEXT[p][math.floor(v + 0.5)] or string.format("%g", v) end
      reaper.TrackFX_GetNumParams = function() return #P end
      reaper.TrackFX_GetParamName = function(tr, fx, p) return true, P[p + 1][1] end
      reaper.TrackFX_GetParam = function(tr, fx, p) return P[p + 1][2], P[p + 1][3], P[p + 1][4] end
      reaper.TrackFX_SetParam = function(tr, fx, p, v) P[p + 1][2] = v return true end
      reaper.TrackFX_GetFormattedParamValue = function(tr, fx, p) return true, text(p, P[p + 1][2]) end
      reaper.TrackFX_GetParameterStepSizes = function(tr, fx, p) return TEXT[p] ~= nil, 1 end
      reaper.TrackFX_FormatParamValueNormalized = function(tr, fx, p, n) return true, text(p, P[p + 1][3] + n * (P[p + 1][4] - P[p + 1][3])) end
      reaper.TrackFX_GetPreset = function() return true, "" end
    `;
    const AT = { trackIndex: 0, fxIndex: 0 };
    const start = async () => {
      const bridge = await startBridge('{ tracks = { { name = "Vox", fx = { "CLAP: Rack" } } } }');
      await bridge.lua(RACK);
      return bridge;
    };
    const names = (list: unknown) => (list as Array<{ name: string }>).map((p) => p.name);

    it('leaves out the settings of switched-off modules and bands, but not the switches of a module that is on', async () => {
      const bridge = await start();
      const heard = ['Gain dB', 'Equalizer included', 'Equalizer Bank 0 Band 1 enabled', 'Equalizer Bank 0 Band 1 gain', 'Limiter bypass',
        'Imager soft_bypass', 'Tape bank1_bypass', 'Dynamics threshold_hold'];
      expect(names((await bridge.send('get_fx_parameters', { ...AT, changedOnly: true })).data?.parameters)).toEqual(heard);
      const summary = (await bridge.send('analyze_fx', AT)).data;
      expect(names(summary?.notableParams)).toEqual(heard);
      expect(names(summary?.switchedOff)).toEqual(['Equalizer Bank 0 Band 2 enabled', 'Clarity included', 'Limiter bypass',
        'Imager soft_bypass', 'Tape bank1_bypass', 'Dynamics comp.enabled']);
      expect((await bridge.send('get_fx_parameters', AT)).data?.matchedCount).toBe(19);
    });

    // Another plugin in the same slot: { name, value, shown text }, every parameter from 0 to 1
    const plugin = (params: string) => `
      local P = { ${params} }
      reaper.TrackFX_GetNumParams = function() return #P end
      reaper.TrackFX_GetParamName = function(tr, fx, p) return true, P[p + 1][1] end
      reaper.TrackFX_GetParam = function(tr, fx, p) return P[p + 1][2], 0, 1 end
      reaper.TrackFX_GetFormattedParamValue = function(tr, fx, p) return true, P[p + 1][3] end
    `;

    // Archetype: Petrucci X has a Chorus before the amp and a Chorus 2 after it
    it.each([
      { chorus: 0, chorus2: 1, heard: ['Chorus 2 Mix', 'Chorus 2 Active'], off: ['Chorus Active'] },
      { chorus: 1, chorus2: 0, heard: ['Chorus Rate', 'Chorus Active'], off: ['Chorus 2 Active'] },
      { chorus: 0, chorus2: 0, heard: [], off: ['Chorus Active', 'Chorus 2 Active'] },
    ])('lets a numbered module with its own switch decide for itself (Chorus $chorus, Chorus 2 $chorus2)', async ({ chorus, chorus2, heard, off }) => {
      const bridge = await start();
      const shown = (on: number) => (on ? '"On"' : '"Off"');
      await bridge.lua(plugin(`{ "Chorus Rate", 0.3, "0.30" }, { "Chorus Active", ${chorus}, ${shown(chorus)} },
        { "Chorus 2 Mix", 0.4, "40 %" }, { "Chorus 2 Active", ${chorus2}, ${shown(chorus2)} }`));
      const summary = (await bridge.send('analyze_fx', AT)).data;
      expect(names(summary?.notableParams)).toEqual(heard);
      expect(names(summary?.switchedOff)).toEqual(off);
      expect(names((await bridge.send('get_fx_parameters', { ...AT, changedOnly: true })).data?.parameters)).toEqual(heard);
    });

    // Fortin Cali Suite and Granophyre: Cab Active is the master switch of Cab 1 and Cab 2, which have their own too
    it.each([
      { cab: 0, heard: [], off: ['Cab Active'] },
      { cab: 1, heard: ['Cab Active', 'Cab 1 Level', 'Cab 1 Active'], off: ['Cab 2 Active'] },
    ])('takes the plain switch for the master of modules numbered from 1 (Cab $cab)', async ({ cab, heard, off }) => {
      const bridge = await start();
      await bridge.lua(plugin(`{ "Cab Active", ${cab}, "${cab ? 'Active' : 'Off'}" }, { "Cab 1 Level", 0.4, "-14 dB" }, { "Cab 1 Active", 1, "On" },
        { "Cab 2 Level", 0.3, "-16 dB" }, { "Cab 2 Active", 0, "Off" }`));
      const summary = (await bridge.send('analyze_fx', AT)).data;
      expect(names(summary?.notableParams)).toEqual(heard);
      expect(names(summary?.switchedOff)).toEqual(off);
      expect(names((await bridge.send('get_fx_parameters', { ...AT, changedOnly: true })).data?.parameters)).toEqual(heard);
    });

    it('still leaves out a numbered group without a switch of its own', async () => {
      const bridge = await start();
      await bridge.lua(plugin('{ "Delay Active", 0, "Off" }, { "Delay 2 Time", 0.4, "400 ms" }'));
      expect(names((await bridge.send('get_fx_parameters', { ...AT, changedOnly: true })).data?.parameters)).toEqual([]);
    });

    // With the pedals on, Darkglass Ultra's Pedal Bypass is 1 and shows "Off", Fortin NTS Suite's shows "Active"
    it.each([
      { name: 'Pedal Bypass', value: 1, text: 'Off', off: false },
      { name: 'Pedal Bypass', value: 0, text: 'On', off: true },
      { name: 'Pedal Bypass', value: 1, text: 'Active', off: false },
      { name: 'Pedal Bypass', value: 0, text: 'normal', off: false },
      { name: 'Pedal Bypass', value: 1, text: 'bypassed', off: true },
      { name: 'Pedal Bypass', value: 1, text: '1.00', off: true },
      { name: 'Pedal On', value: 0, text: 'On', off: false },
      { name: 'Pedal On', value: 1, text: 'Off', off: true },
      { name: 'Pedal On', value: 0, text: 'Inactive', off: true },
      { name: 'Pedal On', value: 0, text: '0.00', off: true },
    ])('reads a switch by its text before its value: $name $value $text', async ({ name, value, text, off }) => {
      const bridge = await start();
      await bridge.lua(plugin(`{ "${name}", ${value}, "${text}" }, { "Pedal Drive", 0.7, "0.70" }`));
      const summary = (await bridge.send('analyze_fx', AT)).data;
      expect(names(summary?.switchedOff ?? [])).toEqual(off ? [name] : []);
      expect(names(summary?.notableParams).includes('Pedal Drive')).toBe(!off);
    });

    it('takes a number in a name pattern as a whole number', async () => {
      const bridge = await start();
      await bridge.lua(plugin(`{ "Equalizer Bank 0 Band 1 shape", 0, "Bell" }, { "Equalizer Bank 0 Band 10 shape", 0, "Bell" },
        { "Equalizer Bank 0 Band 21 shape", 0, "Bell" }, { "Equalizer Bank1 shape", 0, "Bell" }, { "Filter slope 12dB", 0, "Off" }`));
      const find = async (namePattern: string) => names((await bridge.send('get_fx_parameters', { ...AT, namePattern })).data?.parameters);
      expect(await find('equalizer band 1 shape')).toEqual(['Equalizer Bank 0 Band 1 shape']);
      expect(await find('equalizer 1 shape')).toEqual(['Equalizer Bank 0 Band 1 shape', 'Equalizer Bank1 shape']);
      expect(await find('filter 12')).toEqual(['Filter slope 12dB']);
    });

    it('finds a name by its words when the pattern is not in it as it stands', async () => {
      const bridge = await start();
      expect(names((await bridge.send('get_fx_parameters', { ...AT, namePattern: 'equalizer band 1 shape' })).data?.parameters)).toEqual(['Equalizer Bank 0 Band 1 shape']);
      expect(names((await bridge.send('get_fx_parameters', { ...AT, namePattern: 'Clarity' })).data?.parameters)).toHaveLength(3);
    });

    it('lists the choices of a stepped parameter, and reads chosen parameters', async () => {
      const bridge = await start();
      const res = await bridge.send('get_fx_parameters', { ...AT, namePattern: 'Band 1 shape', includeOptions: true });
      expect(res.data?.parameters).toEqual([expect.objectContaining({
        index: 3, options: [{ value: 0, text: 'Bell' }, { value: 1, text: 'Low Shelf' }, { value: 2, text: 'High Pass' }],
      })]);
      expect(names((await bridge.send('get_fx_parameters', { ...AT, paramIndices: '0,11' })).data?.parameters)).toEqual(['Gain dB', 'Limiter ceiling']);
    });

    it('refuses duplicate exact names and lists both indices without writing either value', async () => {
      const bridge = await start();
      await bridge.lua(`
        local name = reaper.TrackFX_GetParamName
        reaper.TrackFX_GetParamName = function(tr, fx, p)
          if p == 0 or p == 10 then return true, "Wet" end
          return name(tr, fx, p)
        end
      `);
      for (const paramName of ['Wet', 'wet']) {
        const res = await bridge.send('set_fx_parameter', { ...AT, paramName, value: 0.5 });
        expect(res.error).toContain('0 "Wet", 10 "Wet"');
      }
      expect(await bridge.lua('return (reaper.TrackFX_GetParam(nil, 0, 0))')).toBe(-3);
      expect(await bridge.lua('return (reaper.TrackFX_GetParam(nil, 0, 10))')).toBe(1);
    });

    it('sets a parameter by name and a choice by its text', async () => {
      const bridge = await start();
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'equalizer bank 0 band_1 shape', valueText: 'high pass' })).data)
        .toMatchObject({ paramIndex: 3, name: 'Equalizer Bank 0 Band 1 shape', asked: 2, value: 2, formatted: 'High Pass' });
      const batch = await bridge.send('set_multiple_fx_parameters', { updates: [
        { ...AT, paramName: 'Clarity included', valueText: 'On' }, { ...AT, paramName: 'gain dB', value: -6 }, { ...AT, paramName: 'reverb', value: 1 },
      ] });
      expect(batch.data).toMatchObject({ updated: 2, total: 3, parameters: [{ paramIndex: 7, value: 1 }, { paramIndex: 0, value: -6 }] });
      expect(batch.data?.errors).toEqual([expect.stringContaining('Track 0 fx 0: no parameter is called "reverb"')]);
    });

    it('takes On and Off for a switch that only shows 1 and 0, and for nothing else', async () => {
      const bridge = await start();
      await bridge.lua('reaper.TrackFX_FormatParamValueNormalized = function(tr, fx, p, n) return true, string.format("%g", n) end');
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'Limiter bypass', valueText: 'off' })).data).toMatchObject({ value: 0 });
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'Limiter bypass', valueText: 'On' })).data).toMatchObject({ value: 1 });
      expect((await bridge.send('set_fx_parameter', { ...AT, paramIndex: 3, valueText: 'On' })).error).toContain('no named choices');
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'Gain dB', valueText: 'On' })).error).toContain('no named choices');
    });

    it('flags only the last write of a parameter that a batch sets twice', async () => {
      const bridge = await start();
      const batch = await bridge.send('set_multiple_fx_parameters', { updates: [{ ...AT, paramIndex: 0, value: 5 }, { ...AT, paramIndex: 0, value: -3 }] });
      const read = batch.data?.parameters as Array<Record<string, unknown>>;
      expect(read.map((p) => [p.value, p.unconfirmed, p.asked])).toEqual([[-3, undefined, undefined], [-3, undefined, undefined]]);
    });

    it('changes nothing when a name is not whole, the arguments disagree, or a choice does not exist', async () => {
      const bridge = await start();
      const several = await bridge.send('set_fx_parameter', { ...AT, paramName: 'Equalizer gain', value: 1 });
      expect(several.error).toContain('It could be 4 "Equalizer Bank 0 Band 1 gain", 6 "Equalizer Bank 0 Band 2 gain"');
      // One parameter has these words, but it is another one
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'Imager bypass', value: 0 })).error).toContain('It could be 12 "Imager soft_bypass"');
      // "hold" is only inside "threshold"
      expect((await bridge.send('set_fx_parameter', { ...AT, paramName: 'Limiter hold', value: 0 })).error).toContain('no parameter is called');
      expect((await bridge.send('set_fx_parameter', { ...AT, paramIndex: 3, paramName: 'Limiter ceiling', value: 0 })).error).toContain('give one of the two');
      expect((await bridge.send('set_fx_parameter', { ...AT, paramIndex: 7, value: 0, valueText: 'On' })).error).toContain('not both');
      const choice = await bridge.send('set_fx_parameter', { ...AT, paramIndex: 3, valueText: 'Notch' });
      expect(choice.error).toContain('no choice "Notch": Bell, Low Shelf, High Pass');
      expect((await bridge.send('set_fx_parameter', { ...AT, paramIndex: 4, valueText: 'loud' })).error).toContain('no named choices');
      expect((await bridge.send('set_fx_parameter', { ...AT, value: 1 })).error).toContain('paramIndex (or paramName)');
      expect((await bridge.send('get_fx_parameters', { ...AT, paramIndices: '3,4,6' })).data?.parameters)
        .toEqual([3, 4, 6].map((index, i) => expect.objectContaining({ index, value: [0, 4, 5][i] })));
    });
  });

  describe('time signature', () => {
    // 7/8 at 96 BPM: numerator, denominator and tempo are all distinct, so a
    // swapped or shifted value can't pass by coincidence (4/4 at 120 would hide it).
    const SEVEN_EIGHT = '{ project = { tempo = 96, num = 7, den = 8 } }';

    it('get_project_info reports the project time signature and tempo separately', async () => {
      const { data } = await (await startBridge(SEVEN_EIGHT)).send('get_project_info');
      expect(data).toMatchObject({ tempo: 96, timeSignatureNumerator: 7, timeSignatureDenominator: 8 });
    });

    it('get_transport_state reports the project time signature and tempo separately', async () => {
      const { data } = await (await startBridge(SEVEN_EIGHT)).send('get_transport_state');
      expect(data).toMatchObject({ tempo: 96, timeSignatureNumerator: 7, timeSignatureDenominator: 8 });
    });

    it('get_tempo_map falls back to the project time signature when there are no markers', async () => {
      const { data } = await (await startBridge(SEVEN_EIGHT)).send('get_tempo_map');
      expect(data?.markers).toEqual([expect.objectContaining({ bpm: 96, timeSigNumerator: 7, timeSigDenominator: 8 })]);
    });
  });

  // Seen live: REAPER stores a note past the item's end and reports success, but it never sounds
  describe('MIDI notes past the end of the item', () => {
    const boot = async () => {
      const bridge = await startBridge('{ tracks = { { name = "Keys", items = 1 } }, midi = { { { notes = 0, events = {} } } } }');
      // An item of 8 beats (4 s at 120 BPM) starting at 2 s
      await bridge.lua(`
        local count = 0
        reaper.GetMediaItemInfo_Value = function(_, k) return k == "D_LENGTH" and 4 or k == "D_POSITION" and 2 or 0 end
        reaper.TimeMap2_timeToQN = function(_, t) return t * 2 end
        reaper.TimeMap2_QNToTime = function(_, q) return q / 2 end
        reaper.MIDI_GetPPQPosFromProjTime = function(_, t) return (t - 2) * 1920 end
        reaper.MIDI_GetProjTimeFromPPQPos = function(_, p) return p / 1920 + 2 end
        reaper.MIDI_InsertNote = function() count = count + 1 return true end
        reaper.MIDI_CountEvts = function() return true, count, 0, 0 end
      `);
      return bridge;
    };
    const note = (startPosition: number) => ({ pitch: 60, velocity: 90, startPosition, duration: 1 });

    it('insert_midi_note warns when the note starts at or after the end, and not before it', async () => {
      const bridge = await boot();
      const inside = await bridge.send('insert_midi_note', { trackIndex: 0, itemIndex: 0, ...note(7.5) });
      expect(inside.data).toEqual({ success: true, noteCount: 1 });
      const past = await bridge.send('insert_midi_note', { trackIndex: 0, itemIndex: 0, ...note(8) });
      expect(past.data).toMatchObject({ noteCount: 2, warning: expect.stringMatching(/^1 note starts past the end of the item \(8 beats\)/) });
    });

    it('edit_midi_note and edit_midi_notes warn when they move a note past the end', async () => {
      const bridge = await boot();
      await bridge.lua(`
        reaper.MIDI_CountEvts = function() return true, 2, 0, 0 end
        reaper.MIDI_GetNote = function() return true, false, false, 0, 960, 0, 60, 90 end
        reaper.MIDI_SetNote = function() return true end
      `);
      const at = { trackIndex: 0, itemIndex: 0 };
      expect((await bridge.send('edit_midi_note', { ...at, noteIndex: 0, startPosition: 2 })).data).not.toHaveProperty('warning');
      expect((await bridge.send('edit_midi_note', { ...at, noteIndex: 0, startPosition: 9 })).data?.warning).toMatch(/^1 note starts past/);
      const edits = [{ noteIndex: 0, startPosition: 9 }, { noteIndex: 1, velocity: 50 }];
      expect((await bridge.send('edit_midi_notes', { ...at, edits })).data?.warning).toMatch(/^1 note starts past/);
    });

    it('insert_midi_notes counts the notes that will not sound', async () => {
      const bridge = await boot();
      const res = await bridge.send('insert_midi_notes', { trackIndex: 0, itemIndex: 0, notes: [note(0), note(9), note(12)] });
      expect(res.data).toMatchObject({ inserted: 3, warning: expect.stringMatching(/^2 notes start past the end of the item \(8 beats\)/) });
    });
  });

  describe('MIDI channel-event counts (issue #22)', () => {
    // MIDI_CountEvts' "cc" count is every channel event MIDI_GetCC reads, so
    // ccCount must count only real CCs (0xB0) and report the rest separately.
    const MIXED = `{
      tracks = { { name = "Keys", items = 1 } },
      midi = { { { notes = 0, events = {
        { 176, 0, 1, 64 }, { 176, 0, 7, 100 }, { 176, 0, 64, 127 },
        { 224, 0, 0, 64 }, { 192, 0, 5, 0 }, { 208, 0, 90, 0 }, { 160, 0, 60, 80 },
      } } } },
    }`;
    const BREAKDOWN = { cc: 3, pitchBend: 1, programChange: 1, channelPressure: 1, polyAftertouch: 1, other: 0 };
    const ITEM = { trackIndex: 0, itemIndex: 0 };

    it('list_midi_items counts only CC messages as ccCount', async () => {
      const { data } = await (await startBridge(MIXED)).send('list_midi_items', { trackIndex: 0 });
      expect(data?.items).toEqual([
        expect.objectContaining({ ccCount: 3, channelEventCount: 7, channelEventCounts: BREAKDOWN }),
      ]);
    });

    it('get_midi_item_properties counts only CC messages as ccCount', async () => {
      const { data } = await (await startBridge(MIXED)).send('get_midi_item_properties', ITEM);
      expect(data).toMatchObject({ ccCount: 3, channelEventCount: 7, channelEventCounts: BREAKDOWN });
    });

    it('ccCount agrees with the events get_midi_cc returns', async () => {
      const bridge = await startBridge(MIXED);
      const cc = await bridge.send('get_midi_cc', ITEM);
      const props = await bridge.send('get_midi_item_properties', ITEM);
      expect(props.data?.ccCount).toBe(cc.data?.total);
    });

    it('analyze_midi reports totalCC as CC messages only', async () => {
      const { data } = await (await startBridge(MIXED)).send('analyze_midi', ITEM);
      expect(data).toMatchObject({ totalCC: 3, channelEventCount: 7, channelEventCounts: BREAKDOWN });
    });

    it('insert_midi_cc returns the CC count after the insert', async () => {
      const { data } = await (await startBridge(MIXED)).send('insert_midi_cc', {
        ...ITEM, ccNumber: 11, value: 90, position: 0,
      });
      expect(data).toMatchObject({ ccCount: 4, channelEventCount: 8 });
    });

    it('delete_midi_cc deletes by channel-event index and returns both counts', async () => {
      // Index 3 is the pitch bend: ccIndex addresses every channel event, as get_midi_cc reports it.
      const { data } = await (await startBridge(MIXED)).send('delete_midi_cc', { ...ITEM, ccIndex: 3 });
      expect(data).toMatchObject({ ccCount: 3, channelEventCount: 6 });
    });

    it('delete_midi_cc names channel events when the index is out of range', async () => {
      const res = await (await startBridge(MIXED)).send('delete_midi_cc', { ...ITEM, ccIndex: 7 });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/out of range \(item has 7 channel events\)/);
    });
  });

  it('get_project_info reports the session it is looking at', async () => {
    const bridge = await startBridge('{ tracks = { { name = "Kick" }, { name = "Snare" } }, cursor = 12.5 }');
    const { data } = await bridge.send('get_project_info');
    expect(data).toMatchObject({ trackCount: 2, cursorPosition: 12.5, sampleRate: 44100, isPlaying: false });
  });

  it.each([
    [0, { playing: false, paused: false, recording: false }],
    [1, { playing: true, paused: false, recording: false }],
    [2, { playing: false, paused: true, recording: false }],
    [5, { playing: true, paused: false, recording: true }],
  ])('get_transport_state decodes play state %i', async (playState, expected) => {
    const { data } = await (await startBridge('{}', playState)).send('get_transport_state');
    expect(data).toMatchObject(expected);
  });

  // Without CF_Json_Parse (SWS has none) the command decoder keeps a nested
  // array as its raw JSON text; batch handlers must still decode it.
  describe('batch commands carrying arrays', () => {
    const TWO_TRACKS = '{ tracks = { { name = "Kick", fx = { "ReaEQ" } }, { name = "Snare", fx = { "ReaComp" } } } }';

    it('set_multiple_track_properties applies every entry', async () => {
      const bridge = await startBridge(TWO_TRACKS);
      const res = await bridge.send('set_multiple_track_properties', {
        tracks: [{ trackIndex: 0, pan: -0.5 }, { trackIndex: 1, mute: 1 }],
      });
      expect(res.data).toMatchObject({ updated: 2, total: 2 });
      expect(await bridge.lua('return reaper.tracks[1].vals.D_PAN')).toBe(-0.5);
      expect(await bridge.lua('return reaper.tracks[2].vals.B_MUTE')).toBe(1);
    });

    it('set_multiple_fx_parameters applies every entry', async () => {
      const bridge = await startBridge(TWO_TRACKS);
      const res = await bridge.send('set_multiple_fx_parameters', {
        updates: [
          { trackIndex: 0, fxIndex: 0, paramIndex: 2, value: 0.25 },
          { trackIndex: 1, fxIndex: 0, paramIndex: 0, value: 0.75 },
        ],
      });
      expect(res.data).toMatchObject({ updated: 2, total: 2 });
      expect(await bridge.lua('return reaper.tracks[1].fx[1].params[2]')).toBe(0.25);
      expect(await bridge.lua('return reaper.tracks[2].fx[1].params[0]')).toBe(0.75);
    });

    it('setup_fx_chain sets each plugin\'s initial parameters', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Vox" } } }');
      const res = await bridge.send('setup_fx_chain', {
        trackIndex: 0,
        plugins: [{ fxName: 'ReaEQ', parameters: [{ index: 1, value: 0.5 }] }, { fxName: 'ReaComp' }],
      });
      expect(res.data).toMatchObject({ added: 2, total: 2 });
      expect(res.data?.errors).toBeUndefined();
      expect(await bridge.lua('return reaper.tracks[1].fx[1].params[1]')).toBe(0.5);
    });

    // Seen live (REAPER 7.86): SetParam answers true, yet ReaEQ clamps a frequency of 1.5 to 1 and a
    // JSFX slider snaps 250.4 to its step. Only a read-back shows what the plugin took.
    const CLAMPING_FX = `
      local set = reaper.TrackFX_SetParam
      reaper.TrackFX_SetParam = function(tr, fx, p, v) return set(tr, fx, p, math.max(0, math.min(1, v))) end
      reaper.TrackFX_GetParam = function(tr, fx, p) return tr.fx[fx + 1].params[p] or 0, 0, 1 end
      reaper.TrackFX_GetFormattedParamValue = function(tr, fx, p) return true, string.format("%.1f", 24000 * (tr.fx[fx + 1].params[p] or 0)) end
    `;

    it('set_fx_parameter returns what the plugin took and how it shows it, not the request', async () => {
      const bridge = await startBridge(TWO_TRACKS);
      await bridge.lua(CLAMPING_FX);
      const res = await bridge.send('set_fx_parameter', { trackIndex: 0, fxIndex: 0, paramIndex: 0, value: 1.5 });
      expect(res.data).toMatchObject({ value: 1, formatted: '24000.0' });
    });

    it('set_multiple_fx_parameters returns the read-back of every entry it set', async () => {
      const bridge = await startBridge(TWO_TRACKS);
      await bridge.lua(CLAMPING_FX);
      const res = await bridge.send('set_multiple_fx_parameters', {
        updates: [
          { trackIndex: 0, fxIndex: 0, paramIndex: 2, value: 0.25 },
          { trackIndex: 9, fxIndex: 0, paramIndex: 0, value: 0.5 },
          { trackIndex: 1, fxIndex: 0, paramIndex: 0, value: -1 },
        ],
      });
      expect(res.data).toMatchObject({ updated: 2, total: 3, errors: ['Track 9 not found'] });
      expect(res.data?.parameters).toEqual([
        expect.objectContaining({ trackIndex: 0, fxIndex: 0, paramIndex: 2, value: 0.25, formatted: '6000.0' }),
        expect.objectContaining({ trackIndex: 1, fxIndex: 0, paramIndex: 0, value: 0, formatted: '0.0', asked: -1 }),
      ]);
    });

    it('setup_fx_chain returns the read-back of the initial parameters', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Vox" } } }');
      await bridge.lua(CLAMPING_FX);
      const res = await bridge.send('setup_fx_chain', {
        trackIndex: 0,
        plugins: [{ fxName: 'ReaEQ', parameters: [{ index: 1, value: 3 }] }, { fxName: 'ReaComp' }],
      });
      const plugins = res.data?.plugins as Array<Record<string, unknown>>;
      expect(plugins[0].parameters).toEqual([{ index: 1, value: 1, formatted: '24000.0' }]);
      expect(plugins[1].parameters).toBeUndefined();
    });

    // Seen live: Ozone 12 sometimes takes a value a moment after SetParam, so the read-back still shows the old one
    it('marks a value that has not moved as unconfirmed instead of reporting it as what the plugin took', async () => {
      const bridge = await startBridge(TWO_TRACKS);
      await bridge.lua(`${CLAMPING_FX}
        local now = reaper.TrackFX_SetParam
        reaper.TrackFX_SetParam = function(tr, fx, p, v) if p == 2 then return true end return now(tr, fx, p, v) end
      `);
      const late = { trackIndex: 0, fxIndex: 0, paramIndex: 2, value: 0.5 };
      expect((await bridge.send('set_fx_parameter', late)).data).toMatchObject({ value: 0, unconfirmed: true });
      const taken = await bridge.send('set_fx_parameter', { ...late, paramIndex: 0, value: 1.5 });
      expect(taken.data).toMatchObject({ value: 1 });
      expect(taken.data).not.toHaveProperty('unconfirmed');

      const batch = await bridge.send('set_multiple_fx_parameters', { updates: [late, { ...late, paramIndex: 1 }] });
      expect((batch.data?.parameters as Array<{ unconfirmed?: boolean }>).map((p) => p.unconfirmed)).toEqual([true, undefined]);
      const chain = await bridge.send('setup_fx_chain', { trackIndex: 1, plugins: [{ fxName: 'ReaEQ', parameters: [{ index: 2, value: 0.5 }] }] });
      expect((chain.data?.plugins as Array<{ parameters: unknown }>)[0].parameters).toEqual([{ index: 2, value: 0, formatted: '0.0', unconfirmed: true }]);
    });

    it('insert_envelope_points inserts every point of the JSON string', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Pad" } } }');
      await bridge.lua(`
        local env = { points = {} }
        reaper.CountTrackEnvelopes = function() return 1 end
        reaper.GetTrackEnvelope = function() return env end
        reaper.GetEnvelopeName = function() return true, "Pan" end
        reaper.InsertEnvelopePointEx = function(e, ai, t, v) e.points[#e.points + 1] = { t, v } end
        reaper.CountEnvelopePointsEx = function(e) return #e.points end
      `);
      const res = await bridge.send('insert_envelope_points', {
        trackIndex: 0,
        envelopeIndex: 0,
        points: JSON.stringify([{ time: 0, value: 1 }, { time: 2, value: 0.5, shape: 2 }]),
      });
      expect(res.data).toMatchObject({ insertedPoints: 2, totalPoints: 2 });
    });
  });

  it('read_track_lufs gives each track its own raw meter slot and reads that slot', async () => {
    const tracks = Array.from({ length: 140 }, (_, i) => `{ name = "T${i}" }`).join(', ');
    const bridge = await startBridge(`{ tracks = { ${tracks} } }`);
    await bridge.lua(`
      reaper.TrackFX_GetParam = function(tr, fx, p) return tr.fx[fx + 1].params[p] or 0 end
      -- The meter writes its readings at gmem[slot * 8 ...], slot being the raw slider value
      reaper.gmem_read = function(i)
        local slot = reaper.tracks[139].fx[#reaper.tracks[139].fx].params[1]
        if slot and i == slot * 8 then return -14 end
        if slot and i == slot * 8 + 5 then return 3 end
        return 0
      end
    `);
    const res = await bridge.send('read_track_lufs', { trackIndex: 138 });
    expect(res.success, res.error).toBe(true);
    expect(res.data).toMatchObject({ integrated: -14, duration: 3, measuring: true });
    expect(await bridge.lua('return reaper.tracks[139].fx[#reaper.tracks[139].fx].params[1]')).toBe(139);
  });

  // The crest and correlation meters each publish a block of 8 values at gmem[slot * 8]
  it.each([
    ['read_track_crest', 2, ['crestFactor', 'peakLevel', 'rmsLevel']],
    ['read_track_correlation', 1, ['correlation', 'stereoWidth', 'midLevel', 'sideLevel']],
  ] as const)('%s gives each track its own slot, so two metered tracks do not read each other', async (command, slotParam, fields) => {
    const bridge = await startBridge('{ tracks = { { name = "Drums" }, { name = "Pad" } } }');
    await bridge.lua(`
      reaper.TrackFX_GetParam = function(tr, fx, p) return tr.fx[fx + 1].params[p] or 0 end
      reaper.TrackFX_GetParamName = function() return true, "gmem Slot" end
      -- Every slot holds its own number: slot 1 reads 10, 11, 12..., slot 2 reads 20, 21, 22...
      reaper.gmem_read = function(i) return (i // 8) * 10 + i % 8 end
    `);
    for (const trackIndex of [0, 1]) {
      const slot = trackIndex + 1;
      const res = await bridge.send(command, { trackIndex });
      expect(res.success, res.error).toBe(true);
      expect(res.data).toMatchObject(Object.fromEntries(fields.map((f, i) => [f, slot * 10 + i])));
      expect(await bridge.lua(`local fx = reaper.tracks[${slot}].fx; return fx[#fx].params[${slotParam}]`)).toBe(slot);
    }
  });

  it.each(['read_track_crest', 'read_track_correlation'])('%s leaves the slot alone once it is set, because writing it restarts the meter', async (command) => {
    const bridge = await startBridge('{ tracks = { { name = "Drums" } } }');
    await bridge.lua(`
      reaper.TrackFX_GetParam = function(tr, fx, p) return tr.fx[fx + 1].params[p] or 0 end
      reaper.TrackFX_GetParamName = function() return true, "gmem Slot" end
      reaper.gmem_read = function() return 1 end
      writes = 0
      local set = reaper.TrackFX_SetParam
      reaper.TrackFX_SetParam = function(...) writes = writes + 1; return set(...) end
    `);
    await bridge.send(command, { trackIndex: 0 });
    await bridge.send(command, { trackIndex: 0 });
    expect(await bridge.lua('return writes')).toBe(1);
  });

  // A meter from before the slot slider (an older ReaPack copy, or one still loaded) has
  // REAPER's own Bypass parameter at that index, so writing the slot there would bypass it.
  it.each([
    ['read_track_crest', 'crestFactor'],
    ['read_track_correlation', 'correlation'],
  ])('%s reads the first block of an older meter and writes none of its parameters', async (command, field) => {
    const bridge = await startBridge('{ tracks = { { name = "Drums" }, { name = "Pad" } } }');
    await bridge.lua(`
      reaper.TrackFX_GetParam = function() return 0 end
      reaper.TrackFX_GetParamName = function() return true, "Bypass" end
      reaper.gmem_read = function(i) return i == 0 and 7 or 0 end
      writes = 0
      reaper.TrackFX_SetParam = function() writes = writes + 1; return true end
    `);
    const res = await bridge.send(command, { trackIndex: 1 });
    expect(res.success, res.error).toBe(true);
    expect(res.data).toMatchObject({ [field]: 7 });
    expect(await bridge.lua('return writes')).toBe(0);
  });

  describe('create_track_envelope', () => {
    // REAPER's chunk names: VOLENV2/PANENV2/WIDTHENV2 are the normal envelopes,
    // VOLENV/PANENV/WIDTHENV their Pre-FX twins, VOLENV3 Trim Volume.
    const ENVELOPE_API = `
      local by_name = {
        ["Volume"] = "<VOLENV2", ["Volume (Pre-FX)"] = "<VOLENV", ["Trim Volume"] = "<VOLENV3",
        ["Pan"] = "<PANENV2", ["Pan (Pre-FX)"] = "<PANENV", ["Width"] = "<WIDTHENV2", ["Mute"] = "<MUTEENV",
      }
      local function find(tr, chunk_name)
        if tr.chunk:find(chunk_name .. "\\n", 1, true) then return { track = tr, name = chunk_name } end
      end
      reaper.GetTrackEnvelopeByChunkName = find
      reaper.GetTrackEnvelopeByName = function(tr, name) return by_name[name] and find(tr, by_name[name]) end
      reaper.CountTrackEnvelopes = function() return 0 end
      reaper.CountEnvelopePoints = function() return 0 end
    `;

    // REAPER drops an envelope block with no points, so each gets one neutral
    // point at 0 (verified live: 1 = unity volume/width, unmuted; pan 0 = center).
    it.each([
      ['Volume', '<VOLENV2', 'PT 0 1 0'],
      ['Pan', '<PANENV2', 'PT 0 0 0'],
      ['Width', '<WIDTHENV2', 'PT 0 1 0'],
      ['Trim Volume', '<VOLENV3', 'PT 0 1 0'],
      ['Mute', '<MUTEENV', 'PT 0 1 0'],
    ])('%s creates the %s envelope with a neutral point', async (envelopeName, chunkName, point) => {
      const bridge = await startBridge('{ tracks = { { name = "Pad" } } }');
      await bridge.lua(ENVELOPE_API);
      const res = await bridge.send('create_track_envelope', { trackIndex: 0, envelopeName });
      expect(res.success, res.error).toBe(true);
      expect(res.data).toMatchObject({ name: envelopeName });
      const chunk = (await bridge.lua('return reaper.tracks[1].chunk')) as string;
      expect(chunk.slice(chunk.indexOf(`${chunkName}\n`)).split('>')[0]).toContain(`\n${point}\n`);
    });

    it('reports a failure when REAPER drops the envelope', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Pad" } } }');
      await bridge.lua(`
        ${ENVELOPE_API}
        reaper.GetTrackEnvelopeByName = function() return nil end
      `);
      const res = await bridge.send('create_track_envelope', { trackIndex: 0, envelopeName: 'Volume' });
      expect(res.success).toBe(false);
      expect(await bridge.lua('return reaper.begins - reaper.ends')).toBe(0);
    });

    it('refuses an FX index the track does not have, without leaving an undo block open', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Pad", fx = { "ReaEQ" } } } }');
      const res = await bridge.send('create_track_envelope', { trackIndex: 0, fxIndex: 3, paramIndex: 0 });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/FX index 3 out of range/);
      expect(await bridge.lua('return reaper.begins - reaper.ends')).toBe(0);
    });

    it('creates an FX parameter envelope', async () => {
      const bridge = await startBridge('{ tracks = { { name = "Pad", fx = { "ReaEQ" } } } }');
      await bridge.lua(`
        ${ENVELOPE_API}
        reaper.TrackFX_GetNumParams = function() return 4 end
        reaper.GetFXEnvelope = function(tr, fx, p, create) return create and { fx = fx, p = p } or nil end
        reaper.TrackFX_GetParamName = function() return true, "Gain" end
      `);
      const res = await bridge.send('create_track_envelope', { trackIndex: 0, fxIndex: 0, paramIndex: 2 });
      expect(res.success, res.error).toBe(true);
      expect(res.data).toMatchObject({ name: 'ReaEQ / Gain' });
      expect(await bridge.lua('return reaper.begins - reaper.ends')).toBe(0);
    });
  });

  // An undo point holds what the plugin has when the block ends; a CLAP has a new value only after its next audio block.
  describe('FX parameter edits and their undo point', () => {
    // Its one parameter has a new value after a few reads
    const late = async () => {
      const bridge = await startBridge('{ missing_fx = "Gone", tracks = { { name = "Vox", fx = { "CLAP: Late" } } } }');
      await bridge.lua(`
        reaper.CF_Json_Parse = false -- the no-op fake would answer for it
        local has, sent, reads = 0, nil, 0
        reaper.TrackFX_GetNumParams = function() return 1 end
        reaper.TrackFX_SetParam = function(tr, fx, p, v) sent, reads = v, 0 return true end
        reaper.TrackFX_GetParam = function(tr, fx)
          if tr.fx[fx + 1].name ~= "CLAP: Late" then return 99, 0, 100 end
          reads = reads + 1
          if sent and reads > 5 then has, sent = sent, nil end
          return has, -12, 12
        end
        local finish = reaper.Undo_EndBlock
        reaper.Undo_EndBlock = function(...) in_undo = has return finish(...) end
      `);
      return bridge;
    };
    const set = { op: 'set_fx_params', track: 0, fx: 0, params: [{ index: 0, value: 6 }] };

    it.each([
      ['set_fx_parameter', { trackIndex: 0, fxIndex: 0, paramIndex: 0, value: 6 }],
      ['set_multiple_fx_parameters', { updates: [{ trackIndex: 0, fxIndex: 0, paramIndex: 0, value: 3 }, { trackIndex: 0, fxIndex: 0, paramIndex: 0, value: 6 }] }],
      ['setup_fx_chain', { trackIndex: 0, plugins: [{ fxName: 'CLAP: Late', parameters: [{ index: 0, value: 6 }] }] }],
      ['run_plan', { ops: JSON.stringify([set]) }],
    ])('%s ends the block once the plugin has the value', async (type, params) => {
      const bridge = await late();
      const res = await bridge.send(type, params);
      expect(res.success, res.error).toBe(true);
      expect(await bridge.lua('return in_undo')).toBe(6);
      if (type === 'setup_fx_chain') {
        const [plugin] = res.data?.plugins as Array<{ parameters: Array<Record<string, unknown>> }>;
        expect(plugin.parameters[0]).toMatchObject({ index: 0, value: 6 });
        expect(plugin.parameters[0].unconfirmed).toBeUndefined();
      }
    });

    it('a failed plan waits as well, so that its revert takes the value back', async () => {
      const bridge = await late();
      const res = await bridge.send('run_plan', { ops: JSON.stringify([set, { op: 'add_fx', track: 0, fxName: 'Gone' }]) });
      expect(res.error).toContain('plan reverted');
      expect(await bridge.lua('return in_undo')).toBe(6);
    });

    it('a plan waits for the plugin it wrote to when another one takes its place', async () => {
      const bridge = await late();
      await bridge.lua(`
        local add = reaper.TrackFX_AddByName
        reaper.TrackFX_AddByName = function(tr, ...) add(tr, ...) table.insert(tr.fx, 1, table.remove(tr.fx)) return 0 end
      `);
      const res = await bridge.send('run_plan', { ops: JSON.stringify([set, { op: 'add_fx', track: 0, fxName: 'Other' }]) });
      expect(res.success, res.error).toBe(true);
      expect(await bridge.lua('return in_undo')).toBe(6);
    });

    it('reports an unconfirmed FX write on timeout, including when reverting a plan', async () => {
      const bridge = await late();
      await bridge.lua('reaper.TrackFX_GetParam = function() return 0, -12, 12 end');
      const applied = await bridge.send('run_plan', { ops: JSON.stringify([set]) });
      expect(applied.data).toMatchObject({ applied: 1, unconfirmed: true, unconfirmedFx: ['op 0 param 0'] });
      const reverted = await bridge.send('run_plan', { ops: JSON.stringify([set, { op: 'add_fx', track: 0, fxName: 'Gone' }]) });
      expect(reverted.error).toContain('unconfirmed');
      expect(reverted.error).toContain('op 0 param 0');
      expect(reverted.error).not.toContain('nothing was changed');
      expect(await bridge.lua('return reaper.begins - reaper.ends')).toBe(0);
    });

    it('a plan ends its undo block when the track it wrote to is gone, or the wait fails', async () => {
      for (const gone of ['reaper.ValidatePtr2 = function() return false end', 'reaper.ValidatePtr2 = function() error("no") end']) {
        const bridge = await late();
        await bridge.lua(`${gone}
          local get, first = reaper.TrackFX_GetParam, true
          reaper.TrackFX_GetParam = function(...) if first then first = false return get(...) end error("MediaTrack expected") end`);
        const res = await bridge.send('run_plan', { ops: JSON.stringify([set]) });
        expect(res.success, res.error).toBe(true);
        expect(await bridge.lua('return reaper.begins - reaper.ends')).toBe(0);
      }
    });
  });

  describe('save_project with a path', () => {
    // On Windows a folder with an open file in it cannot be renamed, and REAPER's os.rename then reports the code
    // of an earlier failure (seen live). io.open of the folder tells: 13 when it is there, 2 when it is missing.
    const saveWith = async (code: number, message: string, stale: number) => {
      const bridge = await startBridge();
      await bridge.lua(`
        os.rename = function() return nil, "stale", ${stale} end
        local open = io.open
        io.open = function(path, ...) if path == "/reaper" then return nil, path .. ": ${message}", ${code} end return open(path, ...) end
        reaper.EnumProjects = function() return 0, "/reaper/projects/Song.rpp" end
        reaper.Main_SaveProjectEx = function(_, path) local f = assert(io.open(path, "w")); f:write("x"); f:close() end
      `);
      return bridge.send('save_project', { path: '/reaper/copy.rpp' });
    };

    it('saves into a folder that is in use', async () => {
      const res = await saveWith(13, 'Permission denied', 2);
      expect(res.success, res.error).toBe(true);
      expect(res.data).toMatchObject({ saved: true, path: '/reaper/copy.rpp' });
    });

    it('refuses a missing folder', async () => {
      const res = await saveWith(2, 'No such file or directory', 13);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/directory \/reaper does not exist/);
    });
  });
});
