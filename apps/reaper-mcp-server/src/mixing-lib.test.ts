/**
 * Behaviour tests for reaper/mcp_mixing_lib.lua, run in real Lua 5.4 (wasmoon) against
 * the fake API in __fixtures__/fake_mixing.lua. Assertions live in the Lua snippets: a
 * failed `assert` rejects the promise.
 */
import { describe, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory } from 'wasmoon';

const LIB_SRC = readFileSync(join(__dirname, '../../../reaper/mcp_mixing_lib.lua'), 'utf8');
const PLAN_SRC = readFileSync(join(__dirname, '../../../reaper/mcp_plan_lib.lua'), 'utf8');
const FAKE_SRC = readFileSync(join(__dirname, '__fixtures__/fake_mixing.lua'), 'utf8');

const factory = new LuaFactory();

const PRELUDE = `
resolve = plan.resolve_track
-- A refusal: no result, an error matching the pattern, and nothing written
function refused(api, pattern, r, err)
  assert(r == nil, "expected a refusal")
  assert(tostring(err):find(pattern), "error was: " .. tostring(err))
  assert(api.writes == 0, "a refusal wrote " .. api.writes .. " times")
end
`;

async function runLua(snippet: string): Promise<void> {
  const lua = await factory.createEngine();
  try {
    lua.global.set('LIB_SRC', LIB_SRC);
    lua.global.set('PLAN_SRC', PLAN_SRC);
    await lua.doString(FAKE_SRC);
    await lua.doString(`mix = load(LIB_SRC, "mcp_mixing_lib.lua")()\nplan = load(PLAN_SRC, "mcp_plan_lib.lua")()\n${PRELUDE}\n${snippet}`);
  } finally {
    lua.global.close();
  }
}

describe('mcp_mixing_lib.lua: automation mode', () => {
  it('sets the mode of tracks by name and index in one undo point, reporting the mode before', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Vox" }, { name = "Bass", automode = 1 } } }
      local r, err = mix.set_automation_mode(api, resolve, { tracks = { "Vox", 1 }, mode = "latch" })
      assert(r, tostring(err))
      assert(r.tracks[1].name == "Vox" and r.tracks[1].before == "trim" and r.tracks[1].mode == "latch")
      assert(r.tracks[2].before == "read" and r.tracks[2].mode == "latch")
      assert(api.tracks[1].automode == 4 and api.tracks[2].automode == 4)
      assert(#api.undo == 1 and api.undo[1] == "MCP: Set automation mode")
      assert(r.globalOverride == "none")
    `);
  });

  it('sets and clears the global override without touching any track', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Vox", automode = 3 } } }
      local r = mix.set_automation_mode(api, resolve, { globalOverride = "bypass" })
      assert(r.globalOverrideBefore == "none" and r.globalOverride == "bypass" and api.override == 6)
      assert(#r.tracks == 0 and api.tracks[1].automode == 3)
      r = mix.set_automation_mode(api, resolve, { globalOverride = "none" })
      assert(r.globalOverride == "none" and api.override == -1)
    `);
  });

  it('refuses an unknown mode or an unknown track and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Vox" } } }
      refused(api, "Unknown mode", mix.set_automation_mode(api, resolve, { tracks = { 0 }, mode = "auto" }))
      refused(api, "not found", mix.set_automation_mode(api, resolve, { tracks = { 0, "Drums" }, mode = "write" }))
      assert(api.tracks[1].automode == 0)
    `);
  });
});

describe('mcp_mixing_lib.lua: FX parameter modulation', () => {
  it('turns on an LFO and reads it back, with the state before (none)', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Synth", fx = { { name = "ReaEQ" } } } } }
      local r, err = mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 1 },
        { baseline = 0.4, lfo = { shape = "triangle", speed = 2, strength = 0.25 } })
      assert(r, tostring(err))
      assert(r.before == nil, "no modulation before")
      local m = r.modulation
      assert(m.paramIndex == 1 and m.name == "P1" and m.baseline == 0.4)
      assert(m.lfo.shape == "triangle" and m.lfo.speed == 2 and m.lfo.strength == 0.25)
      assert(m.audio == nil and m.link == nil)
      assert(#api.undo == 1)
      local list = mix.get_modulation(api, { trackIndex = 0, fxIndex = 0 })
      assert(#list.modulated == 1 and list.modulated[1].paramIndex == 1, "only the modulated parameter is listed")
    `);
  });

  it('links a parameter to another FX parameter, naming the source', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Bus", fx = { { name = "ReaEQ" }, { name = "ReaComp" } } } } }
      local r, err = mix.set_modulation(api, { trackIndex = 0, fxIndex = 1, paramIndex = 0 },
        { link = { fxIndex = 0, paramIndex = 2, scale = -0.5, offset = 0.1 } })
      assert(r, tostring(err))
      local l = r.modulation.link
      assert(l.fxIndex == 0 and l.paramIndex == 2 and l.fxName == "ReaEQ" and l.paramName == "P2")
      assert(l.scale == -0.5 and l.offset == 0.1)
    `);
  });

  it('a modulation REAPER refuses half way is undone, not left half applied', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      local set = api.TrackFX_SetNamedConfigParm
      api.TrackFX_SetNamedConfigParm = function(tr, i, key, v)
        if key:find("lfo.speed") then return false end
        return set(tr, i, key, v)
      end
      local ok, err = pcall(mix.set_modulation, api, { trackIndex = 0, fxIndex = 0, paramIndex = 0 }, { lfo = { shape = "sine", speed = 2 } })
      assert(not ok and tostring(err):find("the edit was undone"), tostring(err))
      assert(next(api.tracks[1].fx[1].cfg) == nil, "no modulation key left behind")
    `);
  });

  it('a modulation refused before any write keeps the last modulation edit', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 0 }, { lfo = { shape = "sine", speed = 2 } })
      local undo_before = #api.undo
      api.TrackFX_SetNamedConfigParm = function() return false end
      local ok, err = pcall(mix.set_modulation, api, { trackIndex = 0, fxIndex = 0, paramIndex = 1 }, { lfo = { shape = "sine", speed = 3 } })
      assert(not ok and not tostring(err):find("undone") and api.undone == nil, tostring(err))
      assert(#api.undo == undo_before and next(api.tracks[1].fx[1].cfg) ~= nil, "the first modulation stays")
    `);
  });

  // REAPER keeps the baseline on the parameter's own scale, at 0 until it is set: an LFO on an EQ gain at 0 dB pulled it to -inf
  it('moves around the current value when no baseline is given, and keeps that baseline on later edits', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      local fx, p = api.tracks[1].fx[1], { trackIndex = 0, fxIndex = 0, paramIndex = 0 }
      fx.params[1] = { name = "Adjustment (dB)", v = 6, min = -150, max = 150 }
      local r, err = mix.set_modulation(api, p, { lfo = { shape = "sine", strength = 0.2 } })
      assert(r, tostring(err))
      assert(tonumber(fx.cfg["param.0.mod.baseline"]) == 6, "REAPER got " .. tostring(fx.cfg["param.0.mod.baseline"]))
      assert(r.modulation.baseline == 0.52 and r.modulation.value == 0.52, "reported " .. r.modulation.baseline)
      fx.params[1].v = 9 -- moved by the LFO: not a new baseline
      r = mix.set_modulation(api, p, { lfo = { speed = 2 } })
      assert(r.modulation.baseline == 0.52, "after an edit " .. r.modulation.baseline)
    `);
  });

  it('takes a baseline as a share of the parameter range, whatever that range is', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      local fx = api.tracks[1].fx[1]
      fx.params[1] = { name = "Adjustment (dB)", v = 0, min = -150, max = 150 }
      local r = mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 0 }, { baseline = 0.75 })
      assert(tonumber(fx.cfg["param.0.mod.baseline"]) == 75, "REAPER got " .. tostring(fx.cfg["param.0.mod.baseline"]))
      assert(r.modulation.baseline == 0.75)
    `);
  });

  it('copes with a parameter that has no usable range', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      local fx, p = api.tracks[1].fx[1], { trackIndex = 0, fxIndex = 0, paramIndex = 0 }
      fx.params[1] = { name = "Endless", v = 0.5, min = -math.huge, max = math.huge }
      local r = mix.set_modulation(api, p, { baseline = 0.25 })
      assert(tonumber(fx.cfg["param.0.mod.baseline"]) == 0.25, "endless: " .. tostring(fx.cfg["param.0.mod.baseline"]))
      assert(r.modulation.baseline == 0.25 and r.modulation.value == 0.5)
      fx.params[1] = { name = "Fixed", v = 5, min = 5, max = 5 }
      r = mix.set_modulation(api, p, { baseline = 0.5 })
      assert(tonumber(fx.cfg["param.0.mod.baseline"]) == 5, "fixed: " .. tostring(fx.cfg["param.0.mod.baseline"]))
      assert(r.modulation.baseline == 0 and r.modulation.value == 0)
    `);
  });

  it('turns modulation off again', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { fx = { {} } } } }
      mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 0 }, { lfo = { shape = "sine" } })
      local r = mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 0 }, { enabled = false })
      assert(r.before.lfo.shape == "sine")
      assert(r.modulation.enabled == false)
      assert(#mix.get_modulation(api, { trackIndex = 0, fxIndex = 0 }).modulated == 0)
    `);
  });

  it('refuses a bad shape, a self-link, a link to a missing FX or an audio channel above the track and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { {}, {} } } } }
      local p = { trackIndex = 0, fxIndex = 0, paramIndex = 1 }
      refused(api, "Unknown LFO shape", mix.set_modulation(api, p, { lfo = { shape = "wobble" } }))
      refused(api, "itself", mix.set_modulation(api, p, { link = { fxIndex = 0, paramIndex = 1 } }))
      refused(api, "link.fxIndex 5 out of range", mix.set_modulation(api, p, { link = { fxIndex = 5, paramIndex = 0 } }))
      refused(api, "above the track", mix.set_modulation(api, p, { audio = { channel = 3 } }))
      refused(api, "baseline", mix.set_modulation(api, p, { baseline = 2 }))
      refused(api, "out of range", mix.set_modulation(api, { trackIndex = 0, fxIndex = 0, paramIndex = 99 }, { baseline = 0.5 }))
    `);
  });
});

describe('mcp_mixing_lib.lua: FX pins', () => {
  it('reads the pin matrix as channel lists with pin names', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { name = "ReaComp", ins = 4, outs = 2 } } } } }
      local r = mix.get_pins(api, { trackIndex = 0, fxIndex = 0 })
      assert(r.trackChannels == 2 and #r.inputs == 4 and #r.outputs == 2)
      assert(r.inputs[3].channels[1] == 3 and r.inputs[3].name == "in 2", "sidechain pin 2 reads channel 3")
      assert(r.outputs[2].channels[1] == 2)
    `);
  });

  it('routes the sidechain pins to channels 3/4, widening the track to 4 channels', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { name = "ReaComp", ins = 4, outs = 2 } } } } }
      local r, err = mix.set_pins(api, { trackIndex = 0, fxIndex = 0 }, { { pin = 2, channels = { 3 } }, { pin = 3, channels = { 4 } } })
      assert(r, tostring(err))
      assert(r.trackChannels == 4 and r.trackChannelsBefore == 2 and api.tracks[1].nchan == 4)
      assert(r.inputs[3].channels[1] == 3 and r.inputs[4].channels[1] == 4)
      assert(r.before.trackChannels == 2)
      assert(#api.undo == 1)
    `);
  });

  it('maps one pin to several channels and channels above 32', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 64, fx = { { ins = 2, outs = 2 } } } } }
      local r = mix.set_pins(api, { trackIndex = 0, fxIndex = 0 }, { { 1, 2 }, { 40 } })
      assert(#r.inputs[1].channels == 2 and r.inputs[2].channels[1] == 40)
      assert(r.trackChannelsBefore == nil, "no widening needed")
    `);
  });

  it('never narrows the track under pins the call leaves as they are', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { name = "ReaComp", ins = 4, outs = 2 } } } } }
      assert(mix.set_pins(api, { trackIndex = 0, fxIndex = 0 }, { { pin = 2, channels = { 3 } }, { pin = 3, channels = { 4 } } }))
      api.writes = 0
      refused(api, "below channel 4", mix.set_pins(api, { trackIndex = 0, fxIndex = 0, trackChannels = 2 }, { { pin = 0, channels = { 1 } } }))
      assert(api.tracks[1].nchan == 4)
    `);
  });

  it('changing only the main pins of a stereo track leaves it stereo, whatever the sidechain pins default to', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { name = "ReaComp", ins = 4, outs = 2 } } } } }
      local r, err = mix.set_pins(api, { trackIndex = 0, fxIndex = 0 }, { { pin = 0, channels = { 2 } }, { pin = 1, channels = { 1 } } })
      assert(r and api.tracks[1].nchan == 2, tostring(err))
      r, err = mix.set_pins(api, { trackIndex = 0, fxIndex = 0, trackChannels = 2 }, { { pin = 0, channels = { 1 } } })
      assert(r and api.tracks[1].nchan == 2, tostring(err))
    `);
  });

  it('refuses a pin REAPER rejects with the pin count the FX reports, and leaves the track as it was', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { name = "Synth", ins = 5, outs = 2, refuse_in_pin = 4 } } } } }
      local ok, err = pcall(mix.set_pins, api, { trackIndex = 0, fxIndex = 0, trackChannels = 4 },
        { { pin = 0, channels = { 3 } }, { pin = 4, channels = { 3 } } })
      assert(not ok, "expected the refusal")
      assert(tostring(err):find("input pin 4", 1, true), "names the side and pin: " .. tostring(err))
      assert(tostring(err):find("reports 5 input pins", 1, true), "names the count: " .. tostring(err))
      -- The block's undo is what leaves the track as it was (the fake restores FX config only)
      assert(tostring(err):find("the edit was undone", 1, true), "says it undid the partial edit: " .. tostring(err))
    `);
  });

  it('refuses a pin the FX does not have, a channel outside 1..64 or too few track channels and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { nchan = 2, fx = { { ins = 2, outs = 2 } } } } }
      local p = { trackIndex = 0, fxIndex = 0 }
      refused(api, "pin 5 out of range", mix.set_pins(api, p, { { pin = 5, channels = { 1 } } }))
      refused(api, "1..64", mix.set_pins(api, p, { { 65 } }))
      refused(api, "below channel 6", mix.set_pins(api, { trackIndex = 0, fxIndex = 0, trackChannels = 4 }, nil, { { 6 } }))
      refused(api, "FX index 3", mix.set_pins(api, { trackIndex = 0, fxIndex = 3 }, { { 1 } }))
    `);
  });
});

describe('mcp_mixing_lib.lua: monitoring FX', () => {
  it('adds a monitoring FX with parameters, toggles it and removes it, each an undo point', async () => {
    await runLua(`
      local api = new_fake{ tracks = {} }
      local r, err = mix.add_monitoring_fx(api, { fxName = "ReaEQ" }, { { paramIndex = 0, value = 0.25 } })
      assert(r, tostring(err))
      assert(r.fxIndex == 0 and r.name == "ReaEQ" and #r.before == 0 and #r.fx == 1)
      assert(api.master.mon[1].params[1].v == 0.25 and #api.master.fx == 0, "on the monitoring chain, not the master FX")
      r = mix.set_monitoring_fx(api, { fxIndex = 0, enabled = false })
      assert(r.fx[1].enabled == false and r.before[1].enabled == true)
      r = mix.remove_monitoring_fx(api, { fxIndex = 0 })
      assert(r.removed == "ReaEQ" and #r.fx == 0)
      assert(#api.undo == 3)
    `);
  });

  it('refuses an unknown index, an unknown plugin or a bad value and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = {} }
      refused(api, "out of range", mix.set_monitoring_fx(api, { fxIndex = 0, enabled = true }))
      refused(api, "out of range", mix.remove_monitoring_fx(api, { fxIndex = 2 }))
      local r, err = mix.add_monitoring_fx(api, { fxName = "NoSuchFX" })
      assert(r == nil and err:find("not found"))
      assert(#api.master.mon == 0)
      mix.add_monitoring_fx(api, { fxName = "ReaEQ" })
      api.writes = 0
      refused(api, "0..1", mix.set_monitoring_fx(api, { fxIndex = 0, params = nil }, { { paramIndex = 0, value = 3 } }))
    `);
  });
});

describe('mcp_mixing_lib.lua: freeze and render in place', () => {
  it('freezes the named tracks only, puts the selection back, and unfreezes them', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Synth", fx = { {}, {} }, items = { {} } }, { name = "Pad", selected = true } } }
      local r, err = mix.freeze_tracks(api, resolve, { tracks = { "Synth" }, mode = "mono" })
      assert(r, tostring(err))
      assert(api.actions[1] == 40901, "the freeze-to-mono action")
      assert(r.tracks[1].frozen == 1 and r.tracks[1].before.frozen == 0)
      assert(r.tracks[1].fx == 0 and r.tracks[1].before.fx == 2)
      assert(api.tracks[1].selected == false and api.tracks[2].selected == true, "selection put back")
      assert(api.tracks[2].freezes == 0, "the other track was not frozen")
      r = mix.unfreeze_tracks(api, resolve, { tracks = { 0 } })
      assert(r.tracks[1].frozen == 0 and r.tracks[1].fx == 2)
      assert(#api.undo == 2)
    `);
  });

  it('refuses to unfreeze a track that is not frozen, to freeze the master or an unknown mode, and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Synth" }, { name = "Pad", frozen = 1 } } }
      refused(api, "Not frozen: Synth", mix.unfreeze_tracks(api, resolve, { tracks = { "Pad", "Synth" } }))
      refused(api, "master", mix.freeze_tracks(api, resolve, { tracks = { "master" } }))
      refused(api, "Unknown mode", mix.freeze_tracks(api, resolve, { tracks = { 0 }, mode = "surround" }))
      assert(#api.actions == 0)
    `);
  });

  it('applies track FX to the given items as a new take, keeping the item selection', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { name = "Gtr", items = { { name = "riff" }, { name = "solo", selected = true } } } } }
      local r, err = mix.apply_fx_to_items(api, {}, { { trackIndex = 0, itemIndex = 0 } })
      assert(r, tostring(err))
      assert(r.items[1].takes == 2 and r.items[1].before.takes == 1 and r.items[1].activeTake == "riff render")
      assert(api.tracks[1].items[2].takes[2] == nil, "the other item was not rendered")
      assert(api.tracks[1].items[1].selected == false and api.tracks[1].items[2].selected == true)
      refused(new_fake{ tracks = { { items = { {} } } } }, "Item 3 not found", mix.apply_fx_to_items(new_fake{ tracks = { { items = { {} } } } }, {}, { { trackIndex = 0, itemIndex = 3 } }))
    `);
  });
});

describe('mcp_mixing_lib.lua: stretch markers', () => {
  it('adds a batch of stretch markers in one undo point', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 2, len = 4 } } } } }
      local r, err = mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { position = 1 }, { position = 2.5, sourcePosition = 2.4 } })
      assert(r, tostring(err))
      assert(r.added == 2 and #r.markers == 2 and r.markers[2].sourcePosition == 2.4)
      assert(#api.undo == 1)
    `);
  });

  it('refuses a marker outside the item or on a MIDI item and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { len = 4 }, { midi = true } } } } }
      refused(api, "marker 2: position 5", mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { position = 1 }, { position = 5 } }))
      refused(api, "MIDI", mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 1 }, { { position = 1 } }))
    `);
  });

  it('quantizes hits to the grid: markers move onto 8ths, with item-end anchors, and the offsets shrink', async () => {
    await runLua(`
      -- 120 BPM: an 8th (grid 0.5 QN) is 0.25 s. Item at 10 s; hits in source seconds.
      local api = new_fake{ tracks = { { items = { { pos = 10, len = 4 } } } } }
      local r, err = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 0.5 }, { 0.52, 1.03, 1.47, 3.98 })
      assert(r, tostring(err))
      assert(r.hits == 4, "four hits inside the item: " .. r.hits)
      assert(r.placed == 3 and r.moved == 3 and r.skipped == 1, "3.98 would snap onto the item end and is skipped")
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(#sm == 5, "two anchors plus three hits: " .. #sm)
      assert(sm[1][1] == 0 and sm[5][1] == 4 and sm[5][2] == 4, "anchors at both ends")
      assert(math.abs(sm[2][1] - 0.5) < 1e-9 and sm[2][2] == 0.52, "0.52 → 0.5, source kept")
      assert(math.abs(sm[3][1] - 1.0) < 1e-9 and math.abs(sm[4][1] - 1.5) < 1e-9)
      assert(r.offsetBefore.maxMs == 30 and r.offsetAfter.maxMs == 0)
      assert(#api.undo == 1 and api.undo[1] == "MCP: Quantize audio")
    `);
  });

  it('applies strength and window: half strength moves halfway, far hits stay put', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 4 } } } } }
      local r = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1, strength = 0.5, window = 0.2 }, { 1.04, 1.25 })
      -- grid 1 QN = 0.5 s; window 0.2 reaches 0.05 s. 1.04 moves halfway to 1.0; 1.25 is too far.
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(math.abs(sm[2][1] - 1.02) < 1e-9, "halfway: " .. sm[2][1])
      assert(math.abs(sm[3][1] - 1.25) < 1e-9, "out of reach stays")
      assert(r.moved == 1 and r.placed == 2)
    `);
  });

  it('keeps one marker when two hits land on the same grid line, and replaces old markers', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 4 } } } } }
      mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { position = 2 } })
      local r = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1 }, { 0.98, 1.03 })
      assert(r.placed == 1 and r.skipped == 1 and r.replacedMarkers == 1)
      assert(#api.tracks[1].items[1].takes[1].sm == 3)
    `);
  });

  it('refuses a quantize with no hit inside the item and keeps the markers the item has', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 4 } } } } }
      mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { position = 2 } })
      local writes = api.writes
      local r, err = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1 }, { 5, 6 })
      assert(r == nil and err:find("No hits inside the item", 1, true), tostring(err))
      assert(api.writes == writes and #api.tracks[1].items[1].takes[1].sm == 1, "the existing marker stays")
    `);
  });

  it('refuses a quantize whose every hit is skipped and keeps the markers the item has', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 4 } } } } }
      mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { position = 1 }, { position = 2 }, { position = 3 } })
      local writes = api.writes
      -- 20 ms in, the grid line at 0 would pull the hit onto the left edge
      local r, err = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1 }, { 0.02 })
      assert(r == nil and err:find("No hit could be placed", 1, true), tostring(err))
      assert(api.writes == writes and #api.tracks[1].items[1].takes[1].sm == 3, "the three markers stay")
    `);
  });

  it('places markers in take time on an item at another play rate, and reports item seconds', async () => {
    await runLua(`
      -- 2x play rate: source second 1.04 plays at item second 0.52 and snaps to the 8th at 0.5;
      -- REAPER keeps marker positions at rate 1, so that marker sits at 1.0 with its source 1.04
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 2, rate = 2 } } } } }
      local r, err = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 0.5 }, { 1.04 })
      assert(r, tostring(err))
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(math.abs(sm[2][1] - 1.0) < 1e-9 and sm[2][2] == 1.04, "hit marker: " .. sm[2][1] .. " " .. sm[2][2])
      assert(sm[3][1] == 4 and sm[3][2] == 4, "end anchor at the item end in take time")
      assert(r.moves[1][1] == 0.52 and r.moves[1][2] == 0.5, "moves are item seconds")

      local api2 = new_fake{ tracks = { { items = { { pos = 0, len = 2, rate = 2 } } } } }
      local a = assert(mix.add_stretch_markers(api2, { trackIndex = 0, itemIndex = 0 }, { { position = 1 } }))
      assert(api2.tracks[1].items[1].takes[1].sm[1][1] == 2 and a.markers[1].position == 1)
    `);
  });

  it('swing widens the reach like quantize_midi, so window 1 still reaches every hit', async () => {
    await runLua(`
      -- 120 BPM, grid 1 QN, swing 0.5: lines at 20 and 21.5 QN. A hit at 20.8 QN (10.4 s) is 0.7 QN from
      -- 21.5, past half a step (0.5) but within (1 + swing) / 2 of one (0.75)
      local api = new_fake{ tracks = { { items = { { pos = 10, len = 4 } } } } }
      local r, err = mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1, swing = 0.5 }, { 0.4 })
      assert(r and r.moved == 1, tostring(err))
      assert(math.abs(api.tracks[1].items[1].takes[1].sm[2][1] - 0.75) < 1e-9, "onto the swung line at 10.75 s")
      api.writes = 0
      refused(api, "swing", mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1, swing = 0.95 }, { 0.4 }))
    `);
  });

  it('refuses a bad grid, strength or a MIDI item and changes nothing', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { len = 4 }, { midi = true } } } } }
      refused(api, "grid", mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 0 }, {}))
      refused(api, "strength", mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 0, grid = 1, strength = 2 }, {}))
      refused(api, "MIDI", mix.quantize_stretch(api, { trackIndex = 0, itemIndex = 1, grid = 1 }, {}))
    `);
  });
});

describe('mcp_mixing_lib.lua: editing stretch markers', () => {
  const SETUP = `
    local api = new_fake{ tracks = { { items = { { pos = 2, len = 4 } } } } }
    local P = { trackIndex = 0, itemIndex = 0 }
    assert(mix.add_stretch_markers(api, P, { { position = 1, sourcePosition = 1 }, { position = 2, sourcePosition = 2 }, { position = 3, sourcePosition = 3 } }))
    local undo_before = #api.undo
    api.writes = 0 -- count only what the call under test writes
  `;

  it('edit_stretch_markers applies several edits at once, keeps the rest, and is one undo point', async () => {
    await runLua(`${SETUP}
      local r, err = mix.edit_stretch_markers(api, P, { { index = 0, position = 1.2 }, { index = 2, slope = 0.5, sourcePosition = 3.1 } })
      assert(r, tostring(err))
      assert(r.edited == 2 and #r.markers == 3 and #r.before == 3)
      assert(r.before[1].position == 1 and r.markers[1].position == 1.2, "first marker moved")
      assert(r.markers[1].sourcePosition == 1, "source untouched when not given")
      assert(r.markers[2].position == 2 and r.markers[2].slope == 0, "an unedited marker is unchanged")
      assert(r.markers[3].sourcePosition == 3.1 and r.markers[3].slope == 0.5)
      assert(#api.undo == undo_before + 1 and api.undo[#api.undo] == "MCP: Edit stretch markers")
    `);
  });

  it('edit_stretch_markers reads positions in item seconds on a sped-up item', async () => {
    await runLua(`
      local api = new_fake{ tracks = { { items = { { pos = 0, len = 4, rate = 2 } } } } }
      local P = { trackIndex = 0, itemIndex = 0 }
      assert(mix.add_stretch_markers(api, P, { { position = 1, sourcePosition = 2 } }))
      local r, err = mix.edit_stretch_markers(api, P, { { index = 0, position = 1.5 } })
      assert(r, tostring(err))
      assert(r.markers[1].position == 1.5, "item seconds in and out: " .. tostring(r.markers[1].position))
    `);
  });

  it('edit_stretch_markers refuses a bad index, a repeat, an empty edit or a bad range and changes nothing', async () => {
    await runLua(`${SETUP}
      refused(api, "not found", mix.edit_stretch_markers(api, P, { { index = 5, position = 1 } }))
      refused(api, "twice", mix.edit_stretch_markers(api, P, { { index = 0, position = 1 }, { index = 0, position = 1.1 } }))
      refused(api, "give position", mix.edit_stretch_markers(api, P, { { index = 0 } }))
      refused(api, "position 9", mix.edit_stretch_markers(api, P, { { index = 0, position = 9 } }))
      refused(api, "slope", mix.edit_stretch_markers(api, P, { { index = 0, slope = 2 } }))
      refused(api, "non%-empty", mix.edit_stretch_markers(api, P, {}))
    `);
  });

  it('edit_stretch_markers refuses a move that folds time — nothing changes, even when an earlier edit was valid', async () => {
    await runLua(`${SETUP}
      -- marker 1 onto marker 2's position
      refused(api, "same position", mix.edit_stretch_markers(api, P, { { index = 0, position = 1.1 }, { index = 1, position = 1.1 } }))
      -- a source that no longer increases with position
      refused(api, "fold time", mix.edit_stretch_markers(api, P, { { index = 0, sourcePosition = 2.5 } }))
    `);
  });
});

describe('mcp_mixing_lib.lua: aligning audio to a guide', () => {
  // A double at project 10 s; its hits in source seconds. The guide wants them at project times.
  const ITEM = `new_fake{ tracks = { { items = { { pos = 10, len = 4 } } } } }`;

  it('align_stretch moves hits onto the guide: offset after is smaller, anchors keep the length, one undo point', async () => {
    await runLua(`
      local api = ${ITEM}
      -- hits at 0.5 / 1.5 / 2.5 s into the item; guide has them at 0.4 / 1.5 / 2.7
      local r, err = mix.align_stretch(api, { trackIndex = 0, itemIndex = 0, guideTrackIndex = 1, guideItemIndex = 0 },
        { { src = 0.5, to = 10.4 }, { src = 1.5, to = 11.5 }, { src = 2.5, to = 12.7 } })
      assert(r, tostring(err))
      assert(r.pairs == 3 and r.placed == 3 and r.moved == 2)
      assert(r.offsetBefore.maxMs == 200 and r.offsetAfter.maxMs == 0, "max offset " .. r.offsetBefore.maxMs .. " -> " .. r.offsetAfter.maxMs)
      assert(r.offsetAfter.avgMs < r.offsetBefore.avgMs)
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(#sm == 5 and sm[1][1] == 0 and sm[5][1] == 4, "anchors at both ends")
      assert(math.abs(sm[2][1] - 0.4) < 1e-9 and sm[2][2] == 0.5, "first hit lands on the guide, source kept")
      assert(math.abs(sm[4][1] - 2.7) < 1e-9)
      assert(#api.undo == 1 and api.undo[1] == "MCP: Align audio to guide")
      assert(r.guideTrackIndex == 1, "the guide is reported for the page")
    `);
  });

  it('align_stretch strength moves each hit only part of the way', async () => {
    await runLua(`
      local api = ${ITEM}
      local r = mix.align_stretch(api, { trackIndex = 0, itemIndex = 0, strength = 0.5 }, { { src = 1, to = 11.2 } })
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(math.abs(sm[2][1] - 1.1) < 1e-9, "halfway from 1.0 to 1.2: " .. sm[2][1])
      assert(r.offsetBefore.maxMs == 200 and r.offsetAfter.maxMs == 100)
    `);
  });

  it('align_stretch dry run reports the plan and writes nothing', async () => {
    await runLua(`
      local api = ${ITEM}
      local r, err = mix.align_stretch(api, { trackIndex = 0, itemIndex = 0, dryRun = true }, { { src = 1, to = 11.2 } })
      assert(r and r.dryRun == true and r.moved == 1 and r.moves[1][2] == 1.2, tostring(err))
      assert(api.writes == 0 and #api.undo == 0 and #api.tracks[1].items[1].takes[1].sm == 0)
    `);
  });

  it('align_stretch moves an extra (consonant tail) pair with its hit without counting it in the offsets', async () => {
    await runLua(`
      local api = ${ITEM}
      local r = mix.align_stretch(api, { trackIndex = 0, itemIndex = 0 },
        { { src = 1, to = 11.2 }, { src = 1.08, to = 11.28, extra = true } })
      assert(r.placed == 1 and r.tails == 1 and r.moved == 1 and r.pairs == 1, "the tail is not counted as a hit")
      assert(r.offsetBefore.maxMs == 200, "only the hit is measured")
      assert(#r.moves == 1, "nor drawn as a move")
      local sm = api.tracks[1].items[1].takes[1].sm
      assert(math.abs((sm[3][1] - sm[2][1]) - 0.08) < 1e-9, "the tail keeps its length")
    `);
  });

  it('align_stretch skips a hit that would cross the previous one, and refuses when nothing can be placed', async () => {
    await runLua(`
      local api = ${ITEM}
      local r = mix.align_stretch(api, { trackIndex = 0, itemIndex = 0 }, { { src = 1, to = 11.5 }, { src = 1.2, to = 11.3 } })
      assert(r.placed == 1 and r.skipped == 1)
      local api2 = ${ITEM}
      refused(api2, "No hits inside", mix.align_stretch(api2, { trackIndex = 0, itemIndex = 0 }, { { src = 9, to = 11 } }))
      refused(api2, "strength", mix.align_stretch(api2, { trackIndex = 0, itemIndex = 0, strength = 0 }, { { src = 1, to = 11 } }))
    `);
  });
});

describe('mcp_mixing_lib.lua: stretch markers kept by a snapshot', () => {
  const SESSION = `
    local function new_session()
      local api = new_fake{ tracks = {
        { name = "Backing", items = { { pos = 10, len = 6, name = "a" }, { pos = 20, len = 4, name = "b" }, { pos = 30, len = 2, midi = true } } },
        { name = "Lead", items = { { pos = 10, len = 6, name = "c" } } },
      } }
      api.tracks[1].items[1].takes[1].sm = { { 0, 0, 0 }, { 1.25, 1, 0 }, { 6, 6, 0.5 } }
      return api
    end
    local function markers(api, t, i)
      local out = {}
      for k, m in ipairs(api.tracks[t].items[i].takes[1].sm) do out[k] = m[1] .. "/" .. m[2] .. "/" .. (m[3] or 0) end
      return table.concat(out, " ")
    end
  `;

  it('puts the markers of an edited item back and leaves untouched items alone', async () => {
    await runLua(`${SESSION}
      local api = new_session()
      local before = markers(api, 1, 1)
      local entries = assert(mix.capture_stretch_markers(api, { 0 }))
      assert(#entries == 2, "the two audio items, not the MIDI one")
      -- an alignment edit after the snapshot
      assert(mix.edit_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { index = 1, position = 1.9 } }))
      assert(markers(api, 1, 1) ~= before)
      local r = mix.restore_stretch_markers(api, entries)
      assert(markers(api, 1, 1) == before, "markers: " .. markers(api, 1, 1))
      assert(r.restored == 1 and r.unchanged == 1 and r.missing == 0)
    `);
  });

  it('removes markers added to an item that had none, and writes nothing when nothing changed', async () => {
    await runLua(`${SESSION}
      local api = new_session()
      local entries = assert(mix.capture_stretch_markers(api, { 0 }))
      local writes = api.writes
      local same = mix.restore_stretch_markers(api, entries)
      assert(api.writes == writes, "an unchanged project was written to")
      assert(same.unchanged == 2 and same.restored == 0)
      assert(mix.add_stretch_markers(api, { trackIndex = 0, itemIndex = 1 }, { { position = 1 } }))
      assert(#api.tracks[1].items[2].takes[1].sm == 1)
      local r = mix.restore_stretch_markers(api, entries)
      assert(#api.tracks[1].items[2].takes[1].sm == 0 and r.restored == 1)
    `);
  });

  it('finds an item by track, position and length when its GUID changed, and counts one that is gone', async () => {
    await runLua(`${SESSION}
      local api = new_session()
      local before = markers(api, 1, 1)
      local entries = assert(mix.capture_stretch_markers(api, { 0 }))
      assert(mix.edit_stretch_markers(api, { trackIndex = 0, itemIndex = 0 }, { { index = 1, position = 1.9 } }))
      api.tracks[1].items[1].guid = "{SPLIT-AND-GLUED}"
      table.remove(api.tracks[1].items, 2) -- item "b" was deleted
      local r = mix.restore_stretch_markers(api, entries)
      assert(markers(api, 1, 1) == before)
      assert(r.restored == 1 and r.missing == 1)
    `);
  });

  it('refuses a snapshot of more audio items than it keeps, asking for a scope', async () => {
    await runLua(`${SESSION}
      local api = new_session()
      mix.MAX_SNAPSHOT_ITEMS = 2
      local entries, err = mix.capture_stretch_markers(api, nil)
      assert(entries == nil and tostring(err):find("trackIndices"), tostring(err))
    `);
  });
});
