/**
 * The pitch lane (create_pitch_lane / correct_vocal_pitch fromTargets) in reaper/mcp_envelopes_lib.lua, run in
 * real Lua against a fake ReaScript API with a two-track project and a constant tempo of 120 BPM (1 s = 1920 ticks).
 */
import { describe, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LuaFactory } from 'wasmoon';

const LIB_SRC = readFileSync(join(__dirname, '../../../reaper/mcp_envelopes_lib.lua'), 'utf8');

const FAKE = `
function new_fake()
  local api = { tracks = { { name = "Lead", guid = "{LEAD}", ext = {}, items = { { pos = 0, len = 20, take = { audio = true } } } } }, now = 0 }
  function api.CountTracks() return #api.tracks end
  function api.GetTrackGUID(tr) return tr.guid end
  function api.time_precise() return api.now end
  function api.GetTrack(_, i) return api.tracks[i + 1] end
  function api.GetMasterTrack() return nil end
  function api.InsertTrackAtIndex(i) table.insert(api.tracks, i + 1, { name = "", guid = "{TRACK" .. i .. "}", ext = {}, items = {} }) end
  function api.GetSetMediaTrackInfo_String(tr, k, v, set)
    if k == "P_NAME" then if set then tr.name = v end return true, tr.name end
    if set then tr.ext[k] = v return true, v end
    return tr.ext[k] ~= nil, tr.ext[k] or ""
  end
  function api.CountTrackMediaItems(tr) return #tr.items end
  function api.GetTrackMediaItem(tr, i) return tr.items[i + 1] end
  function api.GetMediaItemInfo_Value(it, k) if k == "D_POSITION" then return it.pos end return it.len end
  function api.DeleteTrackMediaItem(tr, it) for i, x in ipairs(tr.items) do if x == it then table.remove(tr.items, i) return true end end end
  function api.CreateNewMIDIItemInProj(tr, a, b, qn)
    assert(qn == false, "times are seconds")
    local it = { pos = a, len = b - a, take = { midi = true, notes = {} } }
    tr.items[#tr.items + 1] = it
    return it
  end
  function api.GetActiveTake(it) return it.take end
  function api.TakeIsMIDI(take) return take.midi == true end
  api.written = {}
  api.rec = function(a, p, points) api.written[#api.written + 1] = { p = p, points = points } return { insertedPoints = #points } end
  function api.MIDI_GetPPQPosFromProjTime(take, t) return t * 1920 end
  function api.MIDI_GetProjTimeFromPPQPos(take, p) return p / 1920 end
  function api.MIDI_InsertNote(take, sel, muted, a, b, chan, pitch, vel)
    take.notes[#take.notes + 1] = { a = a, b = b, chan = chan, pitch = pitch, vel = vel, muted = muted }
  end
  function api.MIDI_Sort() end
  function api.MIDI_CountEvts(take) return true, #take.notes, 0, 0 end
  function api.MIDI_GetNote(take, i) local n = take.notes[i + 1] return true, false, n.muted, n.a, n.b, n.chan, n.pitch, n.vel end
  function api.MarkTrackItemsDirty() end
  function api.Undo_BeginBlock() end
  function api.Undo_EndBlock() end
  function api.UpdateArrange() end
  api.ext = {}
  function api.GetExtState(section, key) return api.ext[section .. "/" .. key] or "" end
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

const NOTES = `{
  { start = 1.0, stop = 2.0, sung = 59.8, target = 60, offsetCents = 20, skip = 0 },
  { start = 2.5, stop = 3.0, sung = 62.04, target = 62, offsetCents = 0, skip = 1 },
}`;

describe('pitch lane (wasmoon)', () => {
  it('puts a new track below the vocal with the sung notes on channel 1 and the targets on channel 0', async () => {
    await runLua(`
      local api = new_fake()
      local r = assert(env.pitch_lane_write(api, { trackIndex = 0 }, ${NOTES}))
      assert(r.created and r.laneTrackIndex == 1 and r.notes == 2 and #api.tracks == 2)
      assert(api.tracks[2].name == "Pitch")
      local notes = api.tracks[2].items[1].take.notes
      assert(#notes == 4)
      local sung, target = {}, {}
      for _, n in ipairs(notes) do
        if n.chan == 1 then sung[#sung + 1] = n else target[#target + 1] = n end
      end
      assert(sung[1].pitch == 60 and target[1].pitch == 60 and target[2].pitch == 62)
      assert(sung[1].vel > 64 and sung[2].vel == 64, "velocity says how far off the sung note was")
      assert(target[1].a == 1920 and target[1].b == 3840, "times are seconds on the tempo map")
    `);
  });

  it('redraws an existing lane instead of stacking a second item on it', async () => {
    await runLua(`
      local api = new_fake()
      assert(env.pitch_lane_write(api, { trackIndex = 0 }, ${NOTES}))
      local r = assert(env.pitch_lane_write(api, { laneTrackIndex = 1 }, ${NOTES}))
      assert(not r.created and #api.tracks == 2 and #api.tracks[2].items == 1)
    `);
  });

  it('reads back only the target notes, as the person left them, in project seconds', async () => {
    await runLua(`
      local api = new_fake()
      assert(env.pitch_lane_write(api, { trackIndex = 0 }, ${NOTES}))
      local take = api.tracks[2].items[1].take
      -- the person moves the first target up a whole tone and deletes the second
      for i = #take.notes, 1, -1 do
        local n = take.notes[i]
        if n.chan == 0 and n.pitch == 62 then table.remove(take.notes, i)
        elseif n.chan == 0 then n.pitch = 62 end
      end
      local r = assert(env.pitch_lane_read(api, { laneTrackIndex = 1, startTime = 0, endTime = 10 }))
      assert(#r.notes == 1 and r.notes[1].pitch == 62 and r.notes[1].start == 1 and r.notes[1].stop == 2)
    `);
  });

  it('refuses a malformed note and writes nothing', async () => {
    await runLua(`
      local api = new_fake()
      local r, err = env.pitch_lane_write(api, { trackIndex = 0 }, { { start = 2, stop = 1, sung = 60, target = 60 } })
      assert(r == nil and err:find("note 0"))
      assert(#api.tracks == 1)
    `);
  });

  // Apply and watch: the item's envelope write is replaced by a recorder, the lane and its notes are real
  const SETUP = `
    local api = new_fake()
    env.set_take_pitch = api.rec
    assert(env.pitch_lane_write(api, { trackIndex = 0, auto = true, strength = 1 }, ${NOTES}))
    local function targets() return api.tracks[2].items[1].take.notes end
    local function target(pitch) for _, n in ipairs(targets()) do if n.chan == 0 and n.pitch == pitch then return n end end end
  `;

  it('applies the targets as drawn, with no detection, and leaves an untouched in-tune note as sung', async () => {
    await runLua(`${SETUP}
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1 }))
      -- first note: 59.8 -> 60 is +20 cents; second was left alone (skip, target unchanged)
      assert(r.corrected == 1 and r.notes[1].shift == 20 and r.notes[2].shift == 0)
      local pts = api.written[1].points
      local at = function(t) local v = 0 for _, p in ipairs(pts) do if p.time <= t then v = p.semitones end end return v end
      assert(math.abs(at(1.5) - 0.2) < 1e-6 and at(2.75) == 0)
      assert(api.written[1].p.trackIndex == 0 and api.written[1].p.replace == true)
    `);
  });

  it('follows an edited target: moving a note up a tone shifts the sung note by the difference, strength scales it', async () => {
    await runLua(`${SETUP}
      target(60).pitch = 62
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1, strength = 0.5 }))
      assert(r.notes[1].shift == 110, "(62 - 59.8) * 100 * 0.5, got " .. tostring(r.notes[1].shift))
    `);
  });

  it('leaves a note alone when its target is deleted or muted, and a dry run writes nothing', async () => {
    await runLua(`${SETUP}
      target(60).muted = true
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1, dryRun = true }))
      assert(r.dryRun and r.corrected == 0 and #r.notes == 1, "a muted target is no segment at all")
      assert(#api.written == 0, "a dry run touches nothing")
    `);
  });

  it('says NO_STORED_LANE for a lane that remembers no notes', async () => {
    await runLua(`
      local api = new_fake()
      env.pitch_lane_write(api, { trackIndex = 0 }, ${NOTES})
      api.tracks[2].ext = {}
      local r, err = env.pitch_lane_apply(api, { laneTrackIndex = 1 })
      assert(r == nil and err == "NO_STORED_LANE")
    `);
  });

  it('the watcher re-applies an auto lane once its targets change, and only then', async () => {
    await runLua(`${SETUP}
      api.now = 1; env.pitch_lane_poll(api)
      assert(#api.written == 1, "a lane never applied is applied on the first tick")
      api.now = 1.2; env.pitch_lane_poll(api)
      assert(#api.written == 1, "polled again within half a second: skipped")
      api.now = 2; env.pitch_lane_poll(api)
      assert(#api.written == 1, "nothing edited: nothing written")
      target(60).pitch = 61
      api.now = 3; env.pitch_lane_poll(api)
      assert(#api.written == 2, "edited: applied again")
      api.now = 4; env.pitch_lane_poll(api)
      assert(#api.written == 2, "and quiet again")
    `);
  });

  it('the watcher ignores a lane that is not auto', async () => {
    await runLua(`
      local api = new_fake()
      env.set_take_pitch = api.rec
      assert(env.pitch_lane_write(api, { trackIndex = 0, auto = false }, ${NOTES}))
      env.pitch_lane_poll(api)
      assert(#api.written == 0)
    `);
  });

  it('the watcher does not re-apply while paused or read-only, and catches up after', async () => {
    await runLua(`${SETUP}
      api.now = 1; env.pitch_lane_poll(api)
      assert(#api.written == 1, "first apply")
      target(60).pitch = 61
      api.ext["MCPBridge/cfg_paused"] = "1"
      api.now = 2; env.pitch_lane_poll(api)
      assert(#api.written == 1, "paused: the edited target is not applied")
      api.ext["MCPBridge/cfg_paused"] = "0"
      api.ext["MCPBridge/cfg_readonly"] = "1"
      api.now = 3; env.pitch_lane_poll(api)
      assert(#api.written == 1, "read-only: still not applied")
      api.ext["MCPBridge/cfg_readonly"] = "0"
      api.now = 4; env.pitch_lane_poll(api)
      assert(#api.written == 2, "resumed: the pending edit is applied")
    `);
  });

  // A pitch the detector held no note for: the lane remembers the voiced frames, so a drawn staircase is followed
  const CONTOUR = `
    local frames = {}
    for k = 0, 30 do frames[#frames + 1] = string.format("%.3f,%.2f", 3.5 + k * 0.03, 60.0) end
    local contour = table.concat(frames, ";")
  `;
  const WITH_CONTOUR = `
    local api = new_fake()
    env.set_take_pitch = api.rec
    ${CONTOUR}
    assert(env.pitch_lane_write(api, { trackIndex = 0, auto = true, contour = contour }, ${NOTES}))
    local function draw(a, b, pitch)
      local take = api.tracks[2].items[1].take
      take.notes[#take.notes + 1] = { a = a * 1920, b = b * 1920, chan = 0, pitch = pitch, vel = 100 }
    end
    local function at(pts, t) local v = 0 for _, p in ipairs(pts) do if p.time <= t then v = p.semitones end end return v end
  `;

  it('follows a staircase drawn where no note was detected: each step is shifted by its pitch minus what was sung there', async () => {
    await runLua(`${WITH_CONTOUR}
      draw(3.5, 3.7, 62); draw(3.7, 3.9, 64)
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1 }))
      local pts = api.written[#api.written].points
      assert(math.abs(at(pts, 3.6) - 2.0) < 1e-6, "step 1: 62 over a sung 60, got " .. at(pts, 3.6))
      assert(math.abs(at(pts, 3.8) - 4.0) < 1e-6, "step 2: 64 over a sung 60, got " .. at(pts, 3.8))
      assert(at(pts, 4.5) == 0, "after the staircase it is back to as sung")
    `);
  });

  it('leaves a drawn target alone where nothing was sung under it', async () => {
    await runLua(`${WITH_CONTOUR}
      draw(3.1, 3.4, 70) -- between the second note and where the voiced frames begin
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1, dryRun = true }))
      local found
      for _, n in ipairs(r.notes) do if n.start == 3.1 then found = n end end
      assert(found and found.shift == 0 and found.sung == nil, "nothing sung there, nothing to shift")
    `);
  });

  it('clears the envelope when every target is deleted', async () => {
    await runLua(`${WITH_CONTOUR}
      assert(env.pitch_lane_apply(api, { laneTrackIndex = 1 }))
      local take = api.tracks[2].items[1].take
      for i = #take.notes, 1, -1 do if take.notes[i].chan == 0 then table.remove(take.notes, i) end end
      assert(env.pitch_lane_apply(api, { laneTrackIndex = 1 }))
      assert(#api.written[#api.written].points == 0, "nothing is shifted, the old shifts are gone")
    `);
  });

  it('keeps the remembered frames when the lane is redrawn without new ones, and replaces them where new ones arrive', async () => {
    await runLua(`${WITH_CONTOUR}
      assert(env.pitch_lane_write(api, { laneTrackIndex = 1 }, ${NOTES}))
      draw(3.5, 3.7, 62)
      local r = assert(env.pitch_lane_apply(api, { laneTrackIndex = 1, dryRun = true }))
      assert(r.notes[#r.notes].sung == 60, "the old frames are still there")
    `);
  });
});
