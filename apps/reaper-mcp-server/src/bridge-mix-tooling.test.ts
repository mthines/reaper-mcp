/**
 * handlers.set_track_property (record arm, phase, input, playback offset),
 * render_track (mcp_render_lib.lua: master = whole mix, no solo) and
 * handlers.remove_mcp_meters and ensure_jsfx_on_track, run in real Lua 5.4 via wasmoon against a fake `reaper`.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory } from 'wasmoon';
import { silence, sine, startJsfx, type Signal } from './__fixtures__/jsfx-runner.js';

const BRIDGE_SRC = readFileSync(join(__dirname, '../../../reaper/mcp_bridge.lua'), 'utf8');
const RENDER_LIB = readFileSync(join(__dirname, '../../../reaper/mcp_render_lib.lua'), 'utf8');
const LUFS_JSFX = readFileSync(join(__dirname, '../../../reaper/mcp_lufs_meter.jsfx'), 'utf8');

function handler(name: string): string {
  const start = BRIDGE_SRC.indexOf(`function handlers.${name}(`);
  const end = BRIDGE_SRC.indexOf('\nend\n', start);
  expect(start).toBeGreaterThan(-1);
  return BRIDGE_SRC.slice(start, end + 5);
}

function fn(name: string): string {
  const start = BRIDGE_SRC.indexOf(`\nfunction ${name}(`);
  const end = BRIDGE_SRC.indexOf('\nend\n', start);
  expect(start).toBeGreaterThan(-1);
  return BRIDGE_SRC.slice(start, end + 5);
}

async function run(setup: string, name: string, check: string): Promise<void> {
  const lua = await new LuaFactory().createEngine();
  try {
    await lua.doString(`handlers = {}\n${setup}`);
    await lua.doString(name.includes('(') ? name : handler(name));
    await lua.doString(check);
  } finally {
    lua.global.close();
  }
}

/** The render lib against the fake API in `setup`; handlers.render_track_to_wav is what the bridge's handler does */
async function runRender(setup: string, check: string): Promise<void> {
  const lua = await new LuaFactory().createEngine();
  try {
    lua.global.set('RENDER_LIB', RENDER_LIB);
    await lua.doString(`handlers = {}\n${setup}
      lib = load(RENDER_LIB, "mcp_render_lib")()
      handlers.render_track_to_wav = function(p) return lib.render_track(reaper, p) end`);
    await lua.doString(check);
  } finally {
    lua.global.close();
  }
}

const FAKE_TRACK_INFO = `
  info = { I_PLAY_OFFSET_FLAG = 3 }
  from_db = function(db) return 10 ^ (db / 20) end
  reaper = {
    GetTrack = function(_, i) if i == 0 then return "TR" end end,
    Undo_BeginBlock = function() end,
    Undo_EndBlock = function() end,
    SetMediaTrackInfo_Value = function(_, key, v) info[key] = v end,
    GetMediaTrackInfo_Value = function(_, key) return info[key] or 0 end,
  }
`;

describe('set_track_property', () => {
  it('sets record arm, phase and input, which the tool advertises', async () => {
    await run(FAKE_TRACK_INFO, 'set_track_property', `
      for _, p in ipairs({ {"recordArm", "I_RECARM", 1}, {"phase", "B_PHASE", 1}, {"input", "I_RECINPUT", 1024} }) do
        local r, err = handlers.set_track_property({ trackIndex = 0, property = p[1], value = p[3] })
        assert(r, err)
        assert(info[p[2]] == p[3], p[1] .. " -> " .. p[2])
      end
    `);
  });

  it('sets playOffsetMs in seconds and clears the bypass and samples flags', async () => {
    await run(FAKE_TRACK_INFO, 'set_track_property', `
      local r, err = handlers.set_track_property({ trackIndex = 0, property = "playOffsetMs", value = -0.84 })
      assert(r, err)
      assert(math.abs(info.D_PLAY_OFFSET - (-0.00084)) < 1e-12, "ms -> s, got " .. tostring(info.D_PLAY_OFFSET))
      assert(info.I_PLAY_OFFSET_FLAG == 0, "flags &1 (bypass) and &2 (samples) cleared")
    `);
  });

  it('still refuses an unknown property', async () => {
    await run(FAKE_TRACK_INFO, 'set_track_property', `
      local r, err = handlers.set_track_property({ trackIndex = 0, property = "width", value = 1 })
      assert(r == nil and err:find("Unknown property"))
    `);
  });
});

const FAKE_RENDER = `
  solo = { [0] = 1, [1] = 0 }
  selected = { T0 = true, T1 = false }
  rendered = false
  written = {}
  render_settings = nil
  selected_at_render = nil
  reaper = {
    IsTrackSelected = function(t) return selected[t] end,
    SetTrackSelected = function(t, v) selected[t] = v end,
    SetOnlyTrackSelected = function(t) for k in pairs(selected) do selected[k] = (k == t) end end,
    GetTrack = function(_, i) if i == 0 or i == 1 then return "T" .. i end end,
    GetMasterTrack = function() return "MASTER" end,
    CountTracks = function() return 2 end,
    GetTempPath = function() return "/tmp" end,
    GetSetMediaTrackInfo_String = function() return true, "Kick" end,
    GetSetProjectInfo_String = function(_, key, v, set) return true, "" end,
    GetSetProjectInfo = function(_, key, v, set)
      if key == "RENDER_SETTINGS" and set and not rendered then render_settings = v end
      return 0
    end,
    GetMediaTrackInfo_Value = function(t) return solo[tonumber(t:sub(2))] or 0 end,
    SetMediaTrackInfo_Value = function(t, _, v)
      if not rendered then written[t] = v end
      if t ~= "MASTER" then solo[tonumber(t:sub(2))] = v end
    end,
    Main_OnCommand = function()
      rendered = true
      selected_at_render = { T0 = selected.T0, T1 = selected.T1 }
    end,
    ShowConsoleMsg = function() end,
  }
  io = { open = function() return { read = function() return "RIFF" end, close = function() end } end }
  os = { remove = function() end, time = os.time }
`;

describe('render_track_to_wav master', () => {
  it('renders -1 as the whole mix: every solo cleared, none set, then restored', async () => {
    await runRender(FAKE_RENDER, `
      local r, err = handlers.render_track_to_wav({ trackIndex = -1, startTime = 0, endTime = 5, commandId = "abc" })
      assert(r, err)
      assert(r.trackName == "MASTER", "name " .. tostring(r.trackName))
      assert(written.T0 == 0 and written.T1 == 0, "all solos cleared during the render")
      assert(written.MASTER == nil, "master is never soloed")
      assert(solo[0] == 1, "user's solo restored")
      assert(render_settings == 0, "master mix, not stems of the selection: " .. tostring(render_settings))
    `);
  });

  it('still solos a normal track', async () => {
    await runRender(FAKE_RENDER, `
      local r, err = handlers.render_track_to_wav({ trackIndex = 1, startTime = 0, endTime = 5, commandId = "abc" })
      assert(r, err)
      assert(written.T1 == 1, "target soloed")
      assert(render_settings == 3, "stems of the selected tracks only (2 renders the master mix in REAPER 7)")
      assert(selected_at_render.T1 == true and selected_at_render.T0 == false, "only the target selected for the stem render")
      assert(selected.T0 == true and selected.T1 == false, "user's selection restored")
    `);
  });
});

const FAKE_METERS = `
  MCP_FX_PREFIX = "MCP "
  container_cache = {}
  chains = {
    T0 = { "ReaEQ", "MCP Meters", "JS: MCP LUFS Meter", "JS: MCP MIDI Emitter" },
  }
  items = { "JS: MCP LUFS Meter", "JS: MCP Crest Factor Meter" } -- what the container holds, at 1000 and up
  reaper = {
    GetTrack = function(_, i) if i == 0 then return "T0" end end,
    Undo_BeginBlock = function() end,
    Undo_EndBlock = function() end,
    TrackFX_GetCount = function(t) return #chains[t] end,
    TrackFX_GetFXName = function(t, i) if i >= 1000 then return true, items[i - 999] end return true, chains[t][i + 1] end,
    TrackFX_Delete = function(t, i) if i >= 1000 then table.remove(items, i - 999) else table.remove(chains[t], i + 1) end end,
    TrackFX_GetNamedConfigParm = function(_, _, key)
      if key == "container_count" then return true, tostring(#items) end
      return true, tostring(1000 + tonumber(key:match("container_item%.(%d+)")))
    end,
  }
`;

describe('render_track_to_wav delivery settings', () => {
  it('renders without the normalize, limiter and dither set for delivery, then puts them back', async () => {
    await runRender(FAKE_RENDER + `
      proj = { RENDER_NORMALIZE = 1 | 8 | 64, RENDER_DITHER = 3 }
      at_render = {}
      local base = reaper.GetSetProjectInfo
      reaper.GetSetProjectInfo = function(p, key, v, set)
        if proj[key] == nil then return base(p, key, v, set) end
        if set then proj[key] = v end
        return proj[key]
      end
      reaper.Main_OnCommand = function() at_render = { n = proj.RENDER_NORMALIZE, d = proj.RENDER_DITHER } end
    `, `
      local r, err = handlers.render_track_to_wav({ trackIndex = -1, startTime = 0, endTime = 5, commandId = "abc" })
      assert(r, err)
      assert(at_render.n == 0 and at_render.d == 0, "raw mix rendered: " .. tostring(at_render.n) .. " " .. tostring(at_render.d))
      assert(proj.RENDER_NORMALIZE == 73 and proj.RENDER_DITHER == 3, "delivery settings restored")
    `);
  });
});

describe('render_track_to_wav secondary format', () => {
  it('renders without the project\'s secondary format (REAPER would stop on a modal error), then puts it back', async () => {
    await runRender(FAKE_RENDER + `
      strs = { RENDER_FORMAT = "l3pm", RENDER_FORMAT2 = "FMW " }
      reaper.GetSetProjectInfo_String = function(_, key, v, set)
        if set then strs[key] = v end
        return true, strs[key] or ""
      end
      reaper.Main_OnCommand = function() at_render = { f = strs.RENDER_FORMAT, f2 = strs.RENDER_FORMAT2 } end
    `, `
      local r, err = handlers.render_track_to_wav({ trackIndex = 1, startTime = 0, endTime = 5, commandId = "abc" })
      assert(r, err)
      assert(at_render.f == "evaw", "WAV rendered: " .. tostring(at_render.f))
      assert(at_render.f2 == "", "no secondary file rendered: " .. tostring(at_render.f2))
      assert(strs.RENDER_FORMAT == "l3pm" and strs.RENDER_FORMAT2 == "FMW ", "both formats restored")
    `);
  });
});

describe('render_track_to_wav offset report', () => {
  it('reports the playback offset in ms (samples mode converted) and the polarity', async () => {
    await runRender(FAKE_RENDER + `
      local base = reaper.GetMediaTrackInfo_Value
      local extra = { I_PLAY_OFFSET_FLAG = 2, D_PLAY_OFFSET = 441, B_PHASE = 1 }
      reaper.GetMediaTrackInfo_Value = function(t, key) return extra[key] or base(t, key) end
    `, `
      local r, err = handlers.render_track_to_wav({ trackIndex = 1, startTime = 0, endTime = 5, commandId = "abc" })
      assert(r, err)
      assert(math.abs(r.playOffsetMs - 10) < 1e-9, "441 samples at 44.1k = 10 ms, got " .. tostring(r.playOffsetMs))
      assert(r.phaseInverted == true)
    `);
  });
});

describe('remove_mcp_meters', () => {
  it('deletes a container of meters and loose meters, keeps other FX and the MIDI emitter', async () => {
    await run(FAKE_METERS, 'remove_mcp_meters', `
      local r, err = handlers.remove_mcp_meters({ trackIndices = { 0, 5 } })
      assert(r, err)
      assert(#chains.T0 == 2 and chains.T0[1] == "ReaEQ" and chains.T0[2] == "JS: MCP MIDI Emitter",
        "left: " .. table.concat(chains.T0, ", "))
      assert(r.tracks[1].removed == 3)
      assert(r.tracks[2].found == false, "unknown track reported, not an error")
    `);
  });

  it('keeps the container when it also holds the MIDI emitter or an FX of the user, and takes only the meters out', async () => {
    await run(FAKE_METERS + 'items = { "JS: MCP LUFS Meter", "JS: MCP MIDI Emitter", "VST: ReaDelay (Cockos)", "JS: MCP Spectrum Analyzer" }', 'remove_mcp_meters', `
      local r, err = handlers.remove_mcp_meters({ trackIndices = { 0 } })
      assert(r, err)
      assert(table.concat(items, ", ") == "JS: MCP MIDI Emitter, VST: ReaDelay (Cockos)", "in the container: " .. table.concat(items, ", "))
      assert(table.concat(chains.T0, ", ") == "ReaEQ, MCP Meters, JS: MCP MIDI Emitter", "on the track: " .. table.concat(chains.T0, ", "))
      assert(r.tracks[1].removed == 3)
    `);
  });

  it('accepts the JSON-string array the bridge parser delivers without CF_Json_Parse', async () => {
    await run(FAKE_METERS, 'remove_mcp_meters', `
      local r, err = handlers.remove_mcp_meters({ trackIndices = "[0, -1]" })
      assert(r, err)
      assert(r.tracks[1].trackIndex == 0 and r.tracks[1].removed == 3)
      assert(r.tracks[2].trackIndex == -1)
    `);
  });
});

// A track whose only FX is the "MCP Meters" container (index 0); REAPER reports
// the container's items by name, the MIDI emitter without its path (seen live).
const FAKE_CONTAINER = `
  container_cache = {}
  items = {}
  inserts = 0
  added = {}
  files = { ["/r/Effects/reaper-mcp/mcp_midi_emitter.jsfx"] = true, ["/r/Effects/reaper-mcp/mcp_lufs_meter.jsfx"] = true }
  file_exists = function(path) return files[path] == true end
  find_or_create_mcp_container = function() return 0 end
  reaper = {
    GetResourcePath = function() return "/r" end,
    TrackFX_GetEnabled = function() return true end,
    TrackFX_GetCount = function() return 1 end,
    TrackFX_GetNamedConfigParm = function(_, _, key)
      if key == "container_count" then return true, tostring(#items) end
      local i = tonumber(key:match("container_item%.(%d+)"))
      return true, tostring(1000 + i)
    end,
    TrackFX_GetFXName = function(_, addr) return true, items[addr - 1000 + 1] end,
    TrackFX_AddByName = function(_, name)
      inserts = inserts + 1
      added[#added + 1] = name
      items[#items + 1] = name:find("emitter") and "JS: MCP MIDI Emitter"
        or "JS: MCP LUFS Meter [reaper-mcp/mcp_lufs_meter.jsfx]"
      return 5
    end,
  }
`;

describe('ensure_jsfx_on_track', () => {
  it('finds the MIDI emitter REAPER names without its path, and inserts it only once', async () => {
    await run(FAKE_CONTAINER, fn('ensure_jsfx_on_track'), `
      local a, err = ensure_jsfx_on_track("T0", "reaper-mcp/mcp_midi_emitter")
      assert(a == 1000, tostring(a) .. " " .. tostring(err))
      local b = ensure_jsfx_on_track("T0", "reaper-mcp/mcp_midi_emitter")
      assert(b == 1000 and inserts == 1, "inserts " .. inserts)
    `);
  });

  it('finds a meter by its path next to the emitter', async () => {
    await run(FAKE_CONTAINER + 'items = { "JS: MCP MIDI Emitter" }', fn('ensure_jsfx_on_track'), `
      local a, err = ensure_jsfx_on_track("T0", "reaper-mcp/mcp_lufs_meter")
      assert(a == 1001, tostring(a) .. " " .. tostring(err))
      assert(ensure_jsfx_on_track("T0", "reaper-mcp/mcp_lufs_meter") == 1001 and inserts == 1)
    `);
  });
});

describe('ensure_jsfx_on_track with the JSFX installed by ReaPack', () => {
  it('inserts the meter from the Meters folder ReaPack puts the package in', async () => {
    await run(FAKE_CONTAINER + 'files = { ["/r/Effects/reaper-mcp/Meters/mcp_lufs_meter.jsfx"] = true }', fn('ensure_jsfx_on_track'), `
      local a, err = ensure_jsfx_on_track("T0", "reaper-mcp/mcp_lufs_meter")
      assert(a == 1000, tostring(a) .. " " .. tostring(err))
      assert(added[1] == "reaper-mcp/Meters/mcp_lufs_meter", added[1])
    `);
  });

  it('prefers the Meters copy when an older setup copy is still in the plain folder', async () => {
    await run(FAKE_CONTAINER + 'files["/r/Effects/reaper-mcp/Meters/mcp_lufs_meter.jsfx"] = true; files["/r/Effects/reaper-mcp/mcp_lufs_meter.jsfx"] = true', fn('ensure_jsfx_on_track'), `
      assert(ensure_jsfx_on_track("T0", "reaper-mcp/mcp_lufs_meter") == 1000)
      assert(added[1] == "reaper-mcp/Meters/mcp_lufs_meter", added[1])
    `);
  });

  it('keeps the plain folder when setup installed the JSFX there', async () => {
    await run(FAKE_CONTAINER, fn('ensure_jsfx_on_track'), `
      assert(ensure_jsfx_on_track("T0", "reaper-mcp/mcp_lufs_meter") == 1000)
      assert(added[1] == "reaper-mcp/mcp_lufs_meter", added[1])
    `);
  });
});

describe('MCP LUFS meter', () => {
  /** What the meter reports after the given parts, each `seconds` long */
  function measure(...parts: [seconds: number, left: Signal, right?: Signal][]) {
    const gmem = new Float64Array(64);
    const meter = startJsfx(LUFS_JSFX, gmem, { track_slot: 1 });
    for (const part of parts) meter.play(...part);
    // It publishes every 4096 samples: play on until it has published the last 100 ms step
    const [, left, right] = parts[parts.length - 1];
    meter.play(4096 / 48000, left, right);
    const [integrated, shortTerm, momentary, peakL, peakR] = gmem.subarray(8);
    return { integrated, shortTerm, momentary, peakL, peakR };
  }

  it('sums the channel mean squares (BS.1770) instead of averaging them', () => {
    // A 997 Hz sine reads its own level when it plays in both channels (EBU Tech 3341), 3 LU less in one
    const both = measure([4, sine(-20)]);
    const one = measure([4, sine(-20), () => 0]);
    for (const window of ['integrated', 'shortTerm', 'momentary'] as const) {
      expect(both[window]).toBeCloseTo(-20, 1);
      expect(one[window]).toBeCloseTo(-23.01, 1);
    }
  });

  // The expected values are sidecar/analysis.py's integrated_loudness() for the same signal; the meter's high-pass reads
  // 0.04 LU lower at every level, so 0.06 is what tells a right gate from a wrong one (0.17 LU and up here)
  it.each([
    ['leaves out quiet parts just below the relative gate', -30.05, -10.4, 90, 10, -10.4649],
    ['leaves them out in a shorter song too', -30.25, -10.44, 27, 3, -10.6603],
    ['counts quiet parts just above the relative gate', -30.203, -10.44, 27, 3, -20.2072],
    ['counts quiet parts further above it', -30.15, -10.44, 27, 3, -20.2023],
  ])('%s (%d LUFS)', (_what, quiet, loud, quietSeconds, loudSeconds, expected) => {
    expect(Math.abs(measure([quietSeconds, sine(quiet)], [loudSeconds, sine(loud)]).integrated - expected)).toBeLessThan(0.06);
  }, 60_000);

  // Seen live: what the running sums leave behind on a silent track read as -321 LUFS
  it('reads -70 short-term and momentary on silence, also after sound, and keeps the integrated value', () => {
    expect(measure([4, silence])).toMatchObject({ integrated: -70, shortTerm: -70, momentary: -70 });
    const after = measure([4, sine(-20)], [4, silence]);
    expect(after).toMatchObject({ shortTerm: -70, momentary: -70 });
    expect(Math.abs(after.integrated + 20)).toBeLessThan(0.5); // only the fade-out blocks move it
  });

  it('floors what is under -70 LUFS and leaves what is above as it is', () => {
    expect(measure([4, sine(-75)])).toMatchObject({ integrated: -70, shortTerm: -70, momentary: -70 });
    const above = measure([4, sine(-69)]);
    for (const window of ['integrated', 'shortTerm', 'momentary'] as const) expect(above[window]).toBeCloseTo(-69, 0);
    expect(above.shortTerm).toBeGreaterThan(-69.1);
  });

  it('reads the level again when sound comes back after silence', () => {
    const back = measure([1, sine(-20)], [4, silence], [4, sine(-30)]);
    expect(back.shortTerm).toBeCloseTo(-30, 0);
    expect(back.momentary).toBeCloseTo(-30, 0);
  });

  it('reports the peak between samples as true peak, per channel', () => {
    // A quarter-rate sine at 0 dB, sampled 45° off its peaks: every sample is 3 dB lower
    const { peakL, peakR } = measure([1, (n) => Math.sin((Math.PI / 2) * n + Math.PI / 4), sine(-20)]);
    expect(Math.abs(peakL ?? NaN)).toBeLessThan(0.2);
    expect(peakR).toBeCloseTo(-20, 1);
  });

  it('finds a new inter-sample peak even when every new sample is below half the held peak', () => {
    // BS.1770-4 Annex 2 phase 2 has these signs and an absolute coefficient sum of 2.0228271484375.
    // After an isolated 1.61 peak, 0.8 samples can therefore still raise the true peak to 1.61826171875.
    const signs = [-1, 1, -1, 1, -1, 1, 1, -1, 1, -1, 1, -1];
    const left: Signal = (n) => n === 0 ? 1.61 : 0.8 * (signs[n - 64] ?? 0);
    const { peakL, peakR } = measure([0.1, left, (n) => left(n) / 2]);
    expect(peakL).toBeCloseTo(20 * Math.log10(1.61826171875), 5);
    expect(peakR).toBeCloseTo(20 * Math.log10(0.809130859375), 5);
  });
});
