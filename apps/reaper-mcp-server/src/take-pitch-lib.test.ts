/**
 * Unit tests for the take Pitch envelope functions in reaper/mcp_envelopes_lib.lua (correct_vocal_pitch's
 * writer), run in real Lua 5.4 (wasmoon) against a small fake ReaScript API: one track with two audio items,
 * the "Take: Toggle take pitch envelope" action creating the envelope on the selected items, and a pitch
 * mode list like REAPER's. Assertions live in the Lua snippets: a failed `assert` rejects the promise.
 */
import { describe, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory } from 'wasmoon';

const LIB_SRC = readFileSync(join(__dirname, '../../../reaper/mcp_envelopes_lib.lua'), 'utf8');

const FAKE = `
function new_fake(items, opts)
  opts = opts or {}
  local api = { undo = {}, actions = {}, writes = 0 }
  local track = { items = {} }
  for i, spec in ipairs(items) do
    local take = { rate = spec.rate or 1, pitch = 0, mode = -1, env = nil, midi = spec.midi }
    track.items[i] = { pos = spec.pos, len = spec.len, take = take, selected = spec.selected or false }
  end
  api.track = track
  local modes = {
    [0] = { "SoundTouch", { "Default settings" } },
    [2] = { "élastique 2.2.8 Pro", { "Normal", "Formant" } },
    [6] = { "élastique 3.3.3 Pro", { "Normal", "Formant" } },
    [7] = { "élastique 3.3.3 Efficient", { "Default" } },
    [8] = { "élastique 3.3.3 Soloist", { "Monophonic", "Speech" } },
  }
  function api.GetTrack(_, i) if i == 0 then return track end end
  function api.GetMasterTrack() return nil end
  function api.CountTrackMediaItems(tr) return #tr.items end
  function api.GetTrackMediaItem(tr, i) return tr.items[i + 1] end
  function api.GetActiveTake(it) return it.take end
  function api.TakeIsMIDI(take) return take.midi == true end
  function api.GetMediaItemInfo_Value(it, k) if k == "D_POSITION" then return it.pos end if k == "D_LENGTH" then return it.len end return 0 end
  function api.GetMediaItemTakeInfo_Value(take, k)
    if k == "D_PLAYRATE" then return take.rate end
    if k == "D_PITCH" then return take.pitch end
    if k == "I_PITCHMODE" then return take.mode end
    return 0
  end
  function api.SetMediaItemTakeInfo_Value(take, k, v) api.writes = api.writes + 1; if k == "I_PITCHMODE" then take.mode = v end end
  -- REAPER hands back no envelope while it has no points (seen live), whatever its state
  function api.GetTakeEnvelopeByName(take, name)
    if name == "Pitch" and take.env and #take.env.points > 0 then return take.env end
  end
  function api.GetSetEnvelopeInfo_String(env, key, value, set)
    local field = key == "ACTIVE" and "active" or key == "VISIBLE" and "visible"
    if set then env[field] = value == "1" return true, value end
    return true, env[field] and "1" or "0"
  end
  function api.NamedCommandLookup(name) if name == "_S&M_TAKEENV10" then return opts.sws or 0 end return 0 end
  function api.CountEnvelopePoints(env) return #env.points end
  function api.GetEnvelopePointEx(env, ai, i) local pt = env.points[i + 1] return true, pt.time, pt.value, pt.shape or 0, 0, false end
  function api.DeleteEnvelopePointEx(env, ai, i) assert(ai == -1); table.remove(env.points, i + 1) end
  function api.InsertEnvelopePointEx(env, ai, time, value, shape) assert(ai == -1); env.points[#env.points + 1] = { time = time, value = value, shape = shape } end
  function api.Envelope_SortPointsEx(env) table.sort(env.points, function(a, b) return a.time < b.time end) end
  function api.CountSelectedMediaItems() local n = 0 for _, it in ipairs(track.items) do if it.selected then n = n + 1 end end return n end
  function api.GetSelectedMediaItem(_, k) local n = 0 for _, it in ipairs(track.items) do if it.selected then if n == k then return it end n = n + 1 end end end
  function api.SelectAllMediaItems(_, on) for _, it in ipairs(track.items) do it.selected = on end end
  function api.SetMediaItemSelected(it, on) it.selected = on end
  function api.Main_OnCommand(id)
    api.actions[#api.actions + 1] = id
    for _, it in ipairs(track.items) do
      if it.selected then
        local take = it.take
        if id == 41612 then
          -- A TOGGLE: creates the envelope with a default point, or switches an existing one off (and back on)
          if not take.env then take.env = { points = { { time = 0, value = 0 } }, active = true, visible = true }
          else
            take.env.active, take.env.visible = not take.env.active, not take.env.visible
            if #take.env.points == 0 then take.env.points[1] = { time = 0, value = 0 } end
          end
        elseif opts.sws and id == opts.sws then
          -- Show and unbypass: idempotent
          if not take.env then take.env = { points = { { time = 0, value = 0 } } } end
          take.env.active, take.env.visible = true, true
          if #take.env.points == 0 then take.env.points[1] = { time = 0, value = 0 } end
        end
      end
    end
  end
  function api.EnumPitchShiftModes(m) local e = modes[m] if e then return true, e[1] end return false end
  function api.EnumPitchShiftSubModes(m, s) local e = modes[m] return e and e[2][s + 1] or nil end
  function api.Undo_BeginBlock() end
  function api.Undo_EndBlock(label) api.undo[#api.undo + 1] = label end
  function api.UpdateArrange() end
  return api
end
`;

const factory = new LuaFactory();

async function runLua(snippet: string): Promise<void> {
  const lua = await factory.createEngine();
  try {
    lua.global.set('LIB_SRC', LIB_SRC);
    await lua.doString(FAKE);
    await lua.doString(`env = load(LIB_SRC, "mcp_envelopes_lib.lua")()\n${snippet}`);
  } finally {
    lua.global.close();
  }
}

const TWO = `{ { pos = 10, len = 8, rate = 1, selected = true }, { pos = 30, len = 8, rate = 2 } }`;

describe('take Pitch envelope (wasmoon)', () => {
  it('creates the envelope on the named item only, keeps the user\'s item selection, and stores points in take time', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local r = assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 1 },
        { { time = 31, semitones = 0.3 }, { time = 33, semitones = -0.4 } }))
      local second = api.track.items[2]
      assert(r.created == true and r.insertedPoints == 2 and r.playRate == 2)
      assert(second.take.env and #second.take.env.points == 2)
      assert(api.track.items[1].take.env == nil, "the other item got no envelope")
      -- project time 31 s is 1 s into the item, which plays at rate 2: 2 s of take time
      assert(second.take.env.points[1].time == 2 and second.take.env.points[2].time == 6, "take time")
      assert(second.take.env.points[1].value == 0.3)
      assert(api.track.items[1].selected and not second.selected, "selection put back")
    `);
  });

  it('replaces the points on a second run instead of stacking them, without running the toggle again', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local pts = { { time = 11, semitones = 0.3 }, { time = 12, semitones = 0.3 } }
      assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0 }, pts))
      local r = assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0 }, { { time = 14, semitones = -0.2 } }))
      assert(r.created == false and r.removedPoints == 2 and r.totalPoints == 1, "removed " .. r.removedPoints .. ", total " .. r.totalPoints)
      assert(#api.actions == 1, "the toggle action ran once, got " .. #api.actions)
    `);
  });

  it('leaves the envelope active and visible however many times it is cleared and written again (the toggle can switch it off)', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local p = { trackIndex = 0, itemIndex = 0 }
      local pts = { { time = 11, semitones = 0.3 }, { time = 12, semitones = 0.3 } }
      for round = 1, 5 do
        assert(env.set_take_pitch(api, p, {}))            -- the clear a replace run starts with: the envelope is now empty
        local r = assert(env.set_take_pitch(api, p, pts))  -- then the write
        local e = api.track.items[1].take.env
        assert(e.active and e.visible, "round " .. round .. ": the envelope was left off")
        assert(#e.points == 2 and r.totalPoints == 2, "round " .. round .. ": points " .. #e.points)
      end
      local info = assert(env.take_pitch_info(api, { trackIndex = 0 }))
      assert(info.items[1].envelopeActive == true and info.items[1].envelopeVisible == true)
    `);
  });

  it('uses SWS\'s idempotent "show and unbypass" instead of the toggle when it is installed', async () => {
    await runLua(`
      local api = new_fake(${TWO}, { sws = 55211 })
      local p = { trackIndex = 0, itemIndex = 0 }
      for _ = 1, 3 do
        assert(env.set_take_pitch(api, p, {}))
        assert(env.set_take_pitch(api, p, { { time = 11, semitones = 0.3 } }))
      end
      for _, id in ipairs(api.actions) do assert(id == 55211, "ran " .. id) end
      local e = api.track.items[1].take.env
      assert(e.active and e.visible)
    `);
  });

  it('clears the envelope with an empty list, and does nothing to an item that has none', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local r = assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0 }, {}))
      assert(r.insertedPoints == 0 and api.track.items[1].take.env == nil and #api.actions == 0)
      assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0 }, { { time = 11, semitones = 1 } }))
      r = assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0 }, {}))
      assert(r.removedPoints == 1 and r.totalPoints == 0)
    `);
  });

  it('refuses a point outside the item, out of order, or past 24 semitones, and writes nothing', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local p = { trackIndex = 0, itemIndex = 0 }
      local function refused(points, pattern)
        local r, err = env.set_take_pitch(api, p, points)
        assert(r == nil and err:find(pattern), "expected " .. pattern .. ", got " .. tostring(err))
      end
      refused({ { time = 25, semitones = 0 } }, "outside the item")
      refused({ { time = 12, semitones = 0 }, { time = 11, semitones = 0 } }, "must increase")
      refused({ { time = 12, semitones = 25 } }, "more than 24")
      refused({ { time = 12 } }, "time and semitones required")
      assert(api.track.items[1].take.env == nil and #api.actions == 0 and #api.undo == 0, "nothing was written")
    `);
  });

  it('sets the shift engine by name: soloist is the newest élastique Soloist; an unknown name lists the real ones', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      local p = { trackIndex = 0, itemIndex = 0, pitchMode = "soloist" }
      local r = assert(env.set_take_pitch(api, p, { { time = 11, semitones = 0.3 } }))
      assert(api.track.items[1].take.mode == (8 << 16) | 0, "mode " .. api.track.items[1].take.mode)
      assert(r.pitchMode.mode == "élastique 3.3.3 Soloist" and r.pitchMode.subMode == "Monophonic")
      p.pitchMode, p.pitchSubMode = "pro", "formant"
      r = assert(env.set_take_pitch(api, p, { { time = 11, semitones = 0.3 } }))
      assert(r.pitchMode.mode == "élastique 3.3.3 Pro" and r.pitchMode.subMode == "Formant", r.pitchMode.mode)
      p.pitchMode, p.pitchSubMode = "nonsense", nil
      local bad, err = env.set_take_pitch(api, p, { { time = 11, semitones = 0.3 } })
      assert(bad == nil and err:find("SoundTouch") and err:find("Soloist"), tostring(err))
      assert(api.track.items[1].take.mode == (6 << 16) | 1, "the refused call left the mode alone")
    `);
  });

  it('reports each audio item in range with its envelope points, pitch and mode', async () => {
    await runLua(`
      local api = new_fake({ { pos = 10, len = 8 }, { pos = 30, len = 8 }, { pos = 50, len = 8, midi = true } })
      assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 0, pitchMode = "soloist" }, { { time = 11, semitones = 1 } }))
      local r = assert(env.take_pitch_info(api, { trackIndex = 0, startTime = 0, endTime = 100 }))
      assert(#r.items == 2, "the MIDI item is left out")
      assert(r.items[1].envelopePoints == 1 and r.items[2].envelopePoints == 0)
      assert(r.items[1].pitchMode.mode == "élastique 3.3.3 Soloist" and r.items[2].pitchMode.mode == "Project default")
      r = assert(env.take_pitch_info(api, { trackIndex = 0, startTime = 20, endTime = 40 }))
      assert(#r.items == 1 and r.items[1].itemIndex == 1)
    `);
  });

  it('lists the envelope points in project seconds and semitones when asked', async () => {
    await runLua(`
      local api = new_fake(${TWO})
      assert(env.set_take_pitch(api, { trackIndex = 0, itemIndex = 1 }, { { time = 31, semitones = 0.3 }, { time = 33, semitones = -0.4 } }))
      local with = assert(env.take_pitch_info(api, { trackIndex = 0, points = true }))
      local second
      for _, it in ipairs(with.items) do if it.itemIndex == 1 then second = it end end
      assert(#second.points == 2 and second.points[1].time == 31 and second.points[2].semitones == -0.4, "points in project time")
      local without = assert(env.take_pitch_info(api, { trackIndex = 0 }))
      assert(without.items[2].points == nil, "only when asked")
    `);
  });
});
